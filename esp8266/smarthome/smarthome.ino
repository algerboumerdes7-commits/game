// ESP8266 (NodeMCU / Wemos D1 mini) firmware. Libraries (Arduino Library Manager):
//   "WebSockets" by Markus Sattler, "DHT sensor library" by Adafruit
#include <ESP8266WiFi.h>
#include <WebSocketsServer.h>
#include <DHT.h>
#include <Servo.h>
#include <LittleFS.h>

const char *LAYOUT_FILE = "/layout.json";

const char *SSID = "SmartHome";        // the hotspot name
const char *PASSWORD = "12345678";   // the hotspot password; change both
// Pins are GPIO numbers; the app uses the NodeMCU labels D1 D2 D5 D6 D7.
const int DHT_PIN = 2;               // D4: DHT11 data pin
const int HUMIDIFIER_PIN = 16;       // D0: on while humidity is below the target

struct Pin { int label; int gpio; };
const Pin PINS[] = {{1, 5}, {2, 4}, {5, 14}, {6, 12}, {7, 13}};

// The phone's hotspot is the network. The first board is .10; give each extra board .11, .12 ...
IPAddress MY_IP(192, 168, 43, 10), GATEWAY(192, 168, 43, 1), MASK(255, 255, 255, 0);

WebSocketsServer ws(81);
DHT dht(DHT_PIN, DHT11);
bool watchA0 = false;
float target = -1;
unsigned long last = 0;

// Set up only when the matching widget is first used.
const int MOTOR[] = {5, 4, 14, 12};      // L298N IN1, IN2, IN3, IN4 (joystick and arrows)
const int RGB_PINS[] = {13, 12, 15};          // red, green, blue (common cathode)
int joyX = 0, joyY = 0;
bool driving = false;
unsigned long lastMove = 0;          // the app repeats motion commands while held
Servo servos[9];
unsigned long offAt[9];             // countdown timers, one for each output
bool timing[9];
unsigned long lastTimer = 0;

void report(const String &key, float value) {
  String m = key + "=" + String(value, 1);
  ws.broadcastTXT(m);
}

void sendMessage(int box, const String &text) {   // box 1..4 = MSG1..MSG4
  String m = "MSG" + String(box) + "=" + text;
  ws.broadcastTXT(m);
}

// Text or a number typed in the app (box 1..4 = T1..T4). Put your own code here.
void onInput(int box, const String &text) {
  Serial.println("T" + String(box) + " = " + text);
  sendMessage(box, "وصل: " + text);
}

void drive(int left, int right) {          // -100..100 for each side
  driving = left || right;
  int speed[] = {left, right};
  for (int side = 0; side < 2; side++) {
    int v = constrain(speed[side], -100, 100);
    int a = MOTOR[side * 2], b = MOTOR[side * 2 + 1];
    pinMode(a, OUTPUT);
    pinMode(b, OUTPUT);
    analogWrite(a, v > 0 ? v * 1023 / 100 : 0);
    analogWrite(b, v < 0 ? -v * 1023 / 100 : 0);
  }
}

// Returns true when the message was a motion or colour command.
bool extra(const String &key, int value) {
  if (key == "JX" || key == "JY" || key == "DIR") lastMove = millis();
  if (key == "JX") { joyX = value; drive(joyY + joyX, joyY - joyX); }
  else if (key == "JY") { joyY = value; drive(joyY + joyX, joyY - joyX); }
  else if (key == "DIR") {                 // 0 stop, 1 forward, 2 back, 3 left, 4 right
    if (value == 1) drive(100, 100);
    else if (value == 2) drive(-100, -100);
    else if (value == 3) drive(-70, 70);
    else if (value == 4) drive(70, -70);
    else drive(0, 0);
  }
  else if (key == "RGB") {
    for (int i = 0; i < 3; i++) {
      pinMode(RGB_PINS[i], OUTPUT);
      analogWrite(RGB_PINS[i], ((value >> (16 - 8 * i)) & 255) * 1023 / 255);
    }
  }
  else return false;
  return true;
}

int gpioFor(int label) {
  for (const Pin &p : PINS) if (p.label == label) return p.gpio;
  return -1;
}

void handle(const String &m) {
  if (m == "R A0") { watchA0 = true; return; }
  int eq = m.indexOf('=');
  if (eq < 1) return;
  String key = m.substring(0, eq);
  if (key.length() == 2 && key[0] == 'T' && isDigit(key[1])) {
    onInput(key.substring(1).toInt(), m.substring(eq + 1));
    return;
  }
  int value = m.substring(eq + 1).toInt();
  if (key == "HSET") {                       // a negative target turns the humidifier off
    target = value;
    if (value < 0) digitalWrite(HUMIDIFIER_PIN, LOW);
    return;
  }
  if (extra(key, value)) return;
  int gpio = gpioFor(key.substring(1).toInt());
  if (gpio < 0) return;
  int n = key.substring(1).toInt();
  if (key[0] == 'W') {                      // on for this many seconds; 0 stops now
    if (servos[n].attached()) servos[n].detach();
    pinMode(gpio, OUTPUT);
    digitalWrite(gpio, value > 0 ? HIGH : LOW);
    timing[n] = value > 0;
    offAt[n] = millis() + value * 1000UL;
    report("W" + String(n), value > 0 ? value : 0);
    if (value <= 0) report("D" + String(n), 0);
  }
  if (key[0] == 'D' || key[0] == 'P') timing[n] = false;   // a manual command wins
  if (key[0] == 'S') {
    if (!servos[n].attached()) servos[n].attach(gpio);
    servos[n].write(constrain(value, 0, 180));
  }
  if (key[0] == 'D') { if (servos[n].attached()) servos[n].detach(); pinMode(gpio, OUTPUT); digitalWrite(gpio, value ? HIGH : LOW); }
  if (key[0] == 'P') { analogWrite(gpio, constrain(value, 0, 1023)); }
}

// The layout is sent by designer.html and read by the app.
void sendLayout(uint8_t client) {
  File f = LittleFS.open(LAYOUT_FILE, "r");
  if (!f) return;
  String m = "LAYOUT=" + f.readString();
  f.close();
  ws.sendTXT(client, m);
}

void saveLayout(uint8_t client, const String &json) {
  File f = LittleFS.open(LAYOUT_FILE, "w");
  bool ok = f && f.print(json) == json.length();
  if (f) f.close();
  ws.sendTXT(client, ok ? "SAVED" : "SAVEFAIL");
  if (!ok) return;
  String m = "LAYOUT=" + json;
  ws.broadcastTXT(m);              // connected phones update at once
}

void onEvent(uint8_t client, WStype_t type, uint8_t *data, size_t length) {
  if (type == WStype_DISCONNECTED && driving) { joyX = joyY = 0; drive(0, 0); }
  if (type == WStype_CONNECTED) { String hello = "MSG1=اللوحة متصلة"; ws.sendTXT(client, hello); }
  if (type != WStype_TEXT) return;
  String m((const char *)data);
  if (m == "GET_LAYOUT") sendLayout(client);
  else if (m.startsWith("LAYOUT=")) saveLayout(client, m.substring(7));
  else handle(m);
}

void setup() {
  Serial.begin(115200);
  pinMode(HUMIDIFIER_PIN, OUTPUT);
  dht.begin();
  analogWriteRange(1023);
  if (!LittleFS.begin()) Serial.println("LittleFS failed");
  WiFi.mode(WIFI_STA);
  WiFi.config(MY_IP, GATEWAY, MASK);
  WiFi.setAutoReconnect(true);
  WiFi.begin(SSID, PASSWORD);              // keeps trying until the hotspot is on
  Serial.println(MY_IP);
  ws.begin();
  ws.onEvent(onEvent);
}

void runTimers() {
  if (millis() - lastTimer < 1000) return;
  lastTimer = millis();
  for (const Pin &p : PINS) {
    if (!timing[p.label]) continue;
    long left = (long)(offAt[p.label] - millis());
    if (left <= 0) {
      timing[p.label] = false;
      digitalWrite(p.gpio, LOW);
      report("D" + String(p.label), 0);
      left = 0;
    }
    if (left > 0) report("D" + String(p.label), 1);   // for an app opened during the countdown
    report("W" + String(p.label), (left + 999) / 1000);
  }
}

void loop() {
  ws.loop();
  // the phone went out of range or froze: do not leave the motors running
  if (driving && millis() - lastMove > 1000) { joyX = joyY = 0; drive(0, 0); }
  runTimers();
  if (millis() - last < 2000) return;
  last = millis();
  float t = dht.readTemperature(), h = dht.readHumidity();
  if (!isnan(t)) report("TEMP", t);
  if (!isnan(h)) report("HUM", h);
  if (target >= 0) digitalWrite(HUMIDIFIER_PIN, !isnan(h) && h < target ? HIGH : LOW);
  if (watchA0) report("A0", analogRead(A0));
}
