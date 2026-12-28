// ESP32 firmware. Libraries (Arduino Library Manager):
//   "WebSockets" by Markus Sattler, "DHT sensor library" by Adafruit
#include <WiFi.h>
#include <WebSocketsServer.h>
#include <DHT.h>

const char *SSID = "SmartHome";
const char *PASSWORD = "12345678";   // change this (8 characters or more)
const int DHT_PIN = 4;               // DHT11 data pin
const int HUMIDIFIER_PIN = 27;       // on while humidity is below the target

const int OUTPUTS[] = {5, 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33};
const int INPUTS[]  = {32, 33, 34, 35, 36, 39};   // ADC1 pins work with WiFi on

WebSocketsServer ws(81);
DHT dht(DHT_PIN, DHT11);
bool watched[40];
float target = -1;
unsigned long last = 0;

template <size_t N> bool has(const int (&list)[N], int pin) {
  for (int p : list) if (p == pin) return true;
  return false;
}

void handle(const String &m) {
  if (m.startsWith("R A")) {
    int pin = m.substring(3).toInt();
    if (has(INPUTS, pin)) watched[pin] = true;
    return;
  }
  int eq = m.indexOf('=');
  if (eq < 1) return;
  String key = m.substring(0, eq);
  int value = m.substring(eq + 1).toInt();
  if (key == "HSET") { target = value; return; }
  int pin = key.substring(1).toInt();
  if (!has(OUTPUTS, pin)) return;
  if (key[0] == 'D') { pinMode(pin, OUTPUT); digitalWrite(pin, value ? HIGH : LOW); }
  if (key[0] == 'P') { analogWrite(pin, constrain(value, 0, 255)); }
}

void onEvent(uint8_t client, WStype_t type, uint8_t *data, size_t length) {
  if (type == WStype_TEXT) handle(String((const char *)data));
}

void report(const String &key, float value) {
  String m = key + "=" + String(value, 1);
  ws.broadcastTXT(m);
}

void setup() {
  Serial.begin(115200);
  pinMode(HUMIDIFIER_PIN, OUTPUT);
  dht.begin();
  WiFi.softAP(SSID, PASSWORD);
  Serial.println(WiFi.softAPIP());    // 192.168.4.1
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
  for (int pin : INPUTS) if (watched[pin]) report("A" + String(pin), analogRead(pin));
}
