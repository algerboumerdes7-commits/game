// ESP32-CAM (AI-Thinker): video at http://192.168.43.50:81/stream and control of the free
// pins on WebSocket port 82. Library: "WebSockets" by Markus Sattler.
// Joins the phone's hotspot. The camera start-up is the one of the CameraWebServer example.
#include "esp_camera.h"
#include <WiFi.h>
#include "esp_http_server.h"
#include <WebSocketsServer.h>
#include <LittleFS.h>

const char *SSID = "SmartHome";
const char *PASSWORD = "12345678";   // the hotspot password
IPAddress ip(192, 168, 43, 50), gateway(192, 168, 43, 1), mask(255, 255, 255, 0);

const int FLASH_PIN = 4;

// LED channel 7 stays clear of channel 0, which drives the camera clock
void flashBegin() {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcAttachChannel(FLASH_PIN, 5000, 8, 7);
  ledcWrite(FLASH_PIN, 0);
#else
  ledcSetup(7, 5000, 8);
  ledcAttachPin(FLASH_PIN, 7);
  ledcWrite(7, 0);
#endif
}

void flash(int level) {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(FLASH_PIN, constrain(level, 0, 255));
#else
  ledcWrite(7, constrain(level, 0, 255));
#endif
}

bool startCamera() {
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = 5;   config.pin_d1 = 18;  config.pin_d2 = 19;  config.pin_d3 = 21;
  config.pin_d4 = 36;  config.pin_d5 = 39;  config.pin_d6 = 34;  config.pin_d7 = 35;
  config.pin_xclk = 0;
  config.pin_pclk = 22;
  config.pin_vsync = 25;
  config.pin_href = 23;
  config.pin_sccb_sda = 26;
  config.pin_sccb_scl = 27;
  config.pin_pwdn = 32;
  config.pin_reset = -1;
  config.xclk_freq_hz = 20000000;
  config.frame_size = FRAMESIZE_UXGA;
  config.pixel_format = PIXFORMAT_JPEG;
  config.grab_mode = CAMERA_GRAB_WHEN_EMPTY;
  config.fb_location = CAMERA_FB_IN_PSRAM;
  config.jpeg_quality = 12;
  config.fb_count = 1;

  if (psramFound()) {
    config.jpeg_quality = 10;
    config.fb_count = 2;
    config.grab_mode = CAMERA_GRAB_LATEST;
  } else {
    config.frame_size = FRAMESIZE_SVGA;
    config.fb_location = CAMERA_FB_IN_DRAM;
  }

  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed with error 0x%x\n", err);
    return false;
  }

  sensor_t *s = esp_camera_sensor_get();
  if (s->id.PID == OV3660_PID) {
    s->set_vflip(s, 1);
    s->set_brightness(s, 1);
    s->set_saturation(s, -2);
  }
  s->set_framesize(s, FRAMESIZE_QVGA);
  return true;
}


// ---------------------------------------------------------------- control of the pins
const char *LAYOUT_FILE = "/layout.json";
// Free when no SD card is used. GPIO12 must be low while the board starts.
const int OUTPUTS[] = {13, 14, 15, 2, 12, FLASH_PIN};   // pin 4 is the flash
const int MOTOR[] = {13, 15, 14, 2};       // L298N IN1, IN2, IN3, IN4 (joystick and arrows)
const int RGB_PINS[] = {14, 15, 13};       // red, green, blue (common cathode)

WebSocketsServer ws(82);
int joyX = 0, joyY = 0;
bool driving = false;
unsigned long lastMove = 0;                // the app repeats motion commands while held
unsigned long offAt[40];
bool timing[40];
unsigned long lastTimer = 0;

void report(const String &key, float value) {
  String m = key + "=" + String(value, 1);
  ws.broadcastTXT(m);
}

// The camera clock uses LED timer 0, so the pins take channels on other timers:
// 2..6 for PWM and 10..14 for servos.
int outputIndex(int pin) {
  for (int i = 0; i < 6; i++) if (OUTPUTS[i] == pin) return i;
  return -1;
}

void release(int pin) {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcDetach(pin);
#else
  ledcDetachPin(pin);
#endif
}

void ledWrite(int pin, int channel, int freq, int bits, uint32_t duty) {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcDetach(pin);
  ledcAttachChannel(pin, freq, bits, channel);
  ledcWrite(pin, duty);
#else
  ledcSetup(channel, freq, bits);
  ledcAttachPin(pin, channel);
  ledcWrite(channel, duty);
#endif
}

void pwmWrite(int pin, int value) {        // 0..255
  if (pin == FLASH_PIN) { flash(value); return; }
  ledWrite(pin, 2 + outputIndex(pin), 5000, 8, constrain(value, 0, 255));
}

// The flash stays on its own LED channel, so that the camera settings keep working.
void switchPin(int pin, bool on) {
  if (pin == FLASH_PIN) { flash(on ? 255 : 0); return; }
  release(pin);
  pinMode(pin, OUTPUT);
  digitalWrite(pin, on ? HIGH : LOW);
}

void servoWrite(int pin, int angle) {      // 500..2500 microseconds at 50 Hz
  if (pin == FLASH_PIN) return;
  uint32_t us = 500 + constrain(angle, 0, 180) * 2000L / 180;
  ledWrite(pin, 10 + outputIndex(pin), 50, 16, us * 65535UL / 20000);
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
    pwmWrite(a, v > 0 ? v * 255 / 100 : 0);
    pwmWrite(b, v < 0 ? -v * 255 / 100 : 0);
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
      pwmWrite(RGB_PINS[i], ((value >> (16 - 8 * i)) & 255) * 255 / 255);
    }
  }
  else return false;
  return true;
}

void handle(const String &m) {
  int eq = m.indexOf('=');
  if (eq < 1) return;
  String key = m.substring(0, eq);
  if (key.length() == 2 && key[0] == 'T' && isDigit(key[1])) {
    onInput(key.substring(1).toInt(), m.substring(eq + 1));
    return;
  }
  int value = m.substring(eq + 1).toInt();
  if (extra(key, value)) return;
  int pin = key.substring(1).toInt();
  if (outputIndex(pin) < 0) return;
  if (key[0] == 'W') {                      // on for this many seconds; 0 stops now
    switchPin(pin, value > 0);
    timing[pin] = value > 0;
    offAt[pin] = millis() + value * 1000UL;
    report("W" + String(pin), value > 0 ? value : 0);
    if (value <= 0) report("D" + String(pin), 0);
  }
  if (key[0] == 'D' || key[0] == 'P') timing[pin] = false;   // a manual command wins
  if (key[0] == 'S') servoWrite(pin, value);
  if (key[0] == 'D') switchPin(pin, value);
  if (key[0] == 'P') pwmWrite(pin, value);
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

void runTimers() {
  if (millis() - lastTimer < 1000) return;
  lastTimer = millis();
  for (int pin : OUTPUTS) {
    if (!timing[pin]) continue;
    long left = (long)(offAt[pin] - millis());
    if (left <= 0) {
      timing[pin] = false;
      switchPin(pin, false);
      report("D" + String(pin), 0);
      left = 0;
    }
    if (left > 0) report("D" + String(pin), 1);   // for an app opened during the countdown
    report("W" + String(pin), (left + 999) / 1000);
  }
}

// ---------------------------------------------------------------- video
static esp_err_t stream(httpd_req_t *req) {
  esp_err_t res = httpd_resp_set_type(req, "multipart/x-mixed-replace;boundary=frame");
  char head[80];
  while (res == ESP_OK) {
    camera_fb_t *fb = esp_camera_fb_get();
    if (!fb) return ESP_FAIL;
    int n = snprintf(head, sizeof(head),
                     "\r\n--frame\r\nContent-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n",
                     (unsigned)fb->len);
    res = httpd_resp_send_chunk(req, head, n);
    if (res == ESP_OK) res = httpd_resp_send_chunk(req, (const char *)fb->buf, fb->len);
    esp_camera_fb_return(fb);
  }
  return res;                         // the viewer left
}

// GET /control?var=name&val=value
static esp_err_t control(httpd_req_t *req) {
  char query[64], name[16], value[8];
  httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
  if (httpd_req_get_url_query_str(req, query, sizeof(query)) != ESP_OK ||
      httpd_query_key_value(query, "var", name, sizeof(name)) != ESP_OK ||
      httpd_query_key_value(query, "val", value, sizeof(value)) != ESP_OK) {
    return httpd_resp_send_500(req);
  }
  sensor_t *s = esp_camera_sensor_get();
  String n = name, v = value;
  int number = v.toInt();
  int level = constrain(number, -2, 2);
  int res = 0;
  if (n == "framesize") {
    framesize_t size = v == "qvga" ? FRAMESIZE_QVGA : v == "svga" ? FRAMESIZE_SVGA
                       : v == "xga" ? FRAMESIZE_XGA : FRAMESIZE_VGA;
    if (!psramFound()) size = FRAMESIZE_QVGA;
    res = s->set_framesize(s, size);
  }
  else if (n == "quality") res = s->set_quality(s, v == "low" ? 30 : v == "high" ? 10 : 16);
  else if (n == "brightness") res = s->set_brightness(s, level);
  else if (n == "contrast") res = s->set_contrast(s, level);
  else if (n == "saturation") res = s->set_saturation(s, level);
  else if (n == "hmirror") res = s->set_hmirror(s, number ? 1 : 0);
  else if (n == "vflip") res = s->set_vflip(s, number ? 1 : 0);
  else if (n == "led") flash(number);
  else res = -1;
  if (res != 0) return httpd_resp_send_500(req);
  return httpd_resp_sendstr(req, "OK");
}

// GET /capture returns one photo
static esp_err_t capture(httpd_req_t *req) {
  camera_fb_t *fb = esp_camera_fb_get();
  if (!fb) return httpd_resp_send_500(req);
  httpd_resp_set_type(req, "image/jpeg");
  esp_err_t res = httpd_resp_send(req, (const char *)fb->buf, fb->len);
  esp_camera_fb_return(fb);
  return res;
}

void addPage(httpd_handle_t server, const char *path, esp_err_t (*handler)(httpd_req_t *)) {
  httpd_uri_t uri = {};
  uri.uri = path;
  uri.method = HTTP_GET;
  uri.handler = handler;
  httpd_register_uri_handler(server, &uri);
}

void setup() {
  Serial.begin(115200);
  Serial.setDebugOutput(true);
  Serial.println();
  Serial.println("1) starting the camera");
  if (!startCamera()) return;          // unplug the power before trying again
  flashBegin();

  Serial.println("2) connecting to the hotspot SmartHome");
  WiFi.config(ip, gateway, mask);
  WiFi.begin(SSID, PASSWORD);
  WiFi.setSleep(false);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();

  Serial.println("3) starting the web server");
  // settings and photos on port 80, the stream on port 81 (it keeps its server busy)
  httpd_config_t config = HTTPD_DEFAULT_CONFIG();
  httpd_handle_t web = NULL, video = NULL;
  if (httpd_start(&web, &config) == ESP_OK) {
    addPage(web, "/control", control);
    addPage(web, "/capture", capture);
  }
  config.server_port += 1;
  config.ctrl_port += 1;
  if (httpd_start(&video, &config) == ESP_OK) addPage(video, "/stream", stream);
  Serial.println("Stream: http://192.168.43.50:81/stream");

  if (!LittleFS.begin(true)) Serial.println("LittleFS failed");
  ws.begin();
  ws.onEvent(onEvent);
  Serial.println("Control: 192.168.43.50 port 82");
}

void loop() {
  ws.loop();
  // the phone went out of range or froze: do not leave the motors running
  if (driving && millis() - lastMove > 1000) { joyX = joyY = 0; drive(0, 0); }
  runTimers();
  delay(2);
}
