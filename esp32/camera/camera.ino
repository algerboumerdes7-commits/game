// ESP32-CAM (AI-Thinker): MJPEG stream at http://192.168.43.50:81/stream
// Joins the phone's hotspot. The camera start-up is the one of the CameraWebServer example.
#include "esp_camera.h"
#include <WiFi.h>
#include "esp_http_server.h"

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
}

void loop() {
  delay(10000);
}
