// ESP32-CAM (AI-Thinker): MJPEG stream at http://192.168.4.50:81/stream
// Joins the network created by the main ESP32 (esp32/smarthome).
#include <WiFi.h>
#include "esp_camera.h"
#include "esp_http_server.h"

const char *SSID = "SmartHome";
const char *PASSWORD = "12345678";   // same as the main board
IPAddress ip(192, 168, 4, 50), gateway(192, 168, 4, 1), mask(255, 255, 255, 0);

bool startCamera() {
  camera_config_t c = {};
  c.ledc_channel = LEDC_CHANNEL_0;
  c.ledc_timer = LEDC_TIMER_0;
  c.pin_d0 = 5;   c.pin_d1 = 18;  c.pin_d2 = 19;  c.pin_d3 = 21;
  c.pin_d4 = 36;  c.pin_d5 = 39;  c.pin_d6 = 34;  c.pin_d7 = 35;
  c.pin_xclk = 0; c.pin_pclk = 22; c.pin_vsync = 25; c.pin_href = 23;
  c.pin_sccb_sda = 26; c.pin_sccb_scl = 27;
  c.pin_pwdn = 32; c.pin_reset = -1;
  c.xclk_freq_hz = 20000000;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = psramFound() ? FRAMESIZE_VGA : FRAMESIZE_QVGA;
  c.jpeg_quality = 12;
  c.fb_count = psramFound() ? 2 : 1;
  if (!psramFound()) c.fb_location = CAMERA_FB_IN_DRAM;
  return esp_camera_init(&c) == ESP_OK;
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

void setup() {
  Serial.begin(115200);
  if (!startCamera()) {
    Serial.println("Camera init failed, restarting");
    delay(3000);
    ESP.restart();
  }
  WiFi.mode(WIFI_STA);
  WiFi.config(ip, gateway, mask);
  WiFi.setSleep(false);
  WiFi.setAutoReconnect(true);
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) delay(500);

  httpd_config_t config = HTTPD_DEFAULT_CONFIG();
  config.server_port = 81;
  httpd_handle_t server = NULL;
  httpd_uri_t uri = {};
  uri.uri = "/stream";
  uri.method = HTTP_GET;
  uri.handler = stream;
  if (httpd_start(&server, &config) == ESP_OK) httpd_register_uri_handler(server, &uri);
  Serial.println("Stream: http://192.168.4.50:81/stream");
}

void loop() {
  delay(1000);
}
