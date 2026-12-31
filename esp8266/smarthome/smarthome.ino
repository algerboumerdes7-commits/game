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
Servo servos[9];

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
  int value = m.substring(eq + 1).toInt();
  if (key == "HSET") { target = value; return; }
  if (extra(key, value)) return;
  int gpio = gpioFor(key.substring(1).toInt());
  if (gpio < 0) return;
  if (key[0] == 'S') {
    int n = key.substring(1).toInt();
    if (!servos[n].attached()) servos[n].attach(gpio);
    servos[n].write(constrain(value, 0, 180));
  }
  if (key[0] == 'D') { pinMode(gpio, OUTPUT); digitalWrite(gpio, value ? HIGH : LOW); }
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
  if (type != WStype_TEXT) return;
  String m((const char *)data);
  if (m == "GET_LAYOUT") sendLayout(client);
  else if (m.startsWith("LAYOUT=")) saveLayout(client, m.substring(7));
  else handle(m);
}

void report(const String &key, float value) {
  String m = key + "=" + String(value, 1);
  ws.broadcastTXT(m);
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

void loop() {
  ws.loop();
  if (millis() - last < 2000) return;
  last = millis();
  float t = dht.readTemperature(), h = dht.readHumidity();
  if (!isnan(t)) report("TEMP", t);
  if (!isnan(h)) report("HUM", h);
  if (target >= 0) digitalWrite(HUMIDIFIER_PIN, !isnan(h) && h < target ? HIGH : LOW);
  if (watchA0) report("A0", analogRead(A0));
}
