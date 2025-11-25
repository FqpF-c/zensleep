#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <ArduinoJson.h>

Adafruit_MPU6050 mpu;

// WiFi Credentials - UPDATE THESE
const char* ssid = "MAHAVIN";
const char* password = "@(123456789)";

// Webhook URL - AWS API Gateway endpoint
const char* webhookURL = "https://rm9blh8b1e.execute-api.ap-south-1.amazonaws.com/prod/sensor-data";

// Sensor data sending interval (milliseconds)
const unsigned long SEND_INTERVAL = 1000; // Send data every 1 second
unsigned long lastSendTime = 0;

void setup() {
  Serial.begin(115200);
  delay(500);

  // ----- Connect to WiFi -----
  Serial.println("Connecting to WiFi...");
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("");
    Serial.println("WiFi connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("");
    Serial.println("WiFi connection failed!");
    Serial.println("Please check your credentials and try again.");
    while (1) {
      delay(1000);
      Serial.println("Waiting for WiFi...");
      WiFi.begin(ssid, password);
      if (WiFi.status() == WL_CONNECTED) {
        Serial.println("WiFi connected!");
        break;
      }
    }
  }

  // ----- MPU6050 Setup -----
  Wire.begin();
  if (!mpu.begin()) {
    Serial.println("MPU6050 not found! Check wiring.");
    while (1);
  }
  Serial.println("MPU6050 ready.");
  mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);

  Serial.println("ZenSleep Band ready!");
  Serial.print("Sending data to: ");
  Serial.println(webhookURL);
}

void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected! Attempting to reconnect...");
    WiFi.begin(ssid, password);
    int attempts = 0;
    while (WiFi.status() != WL_CONNECTED && attempts < 20) {
      delay(500);
      Serial.print(".");
      attempts++;
    }
    if (WiFi.status() == WL_CONNECTED) {
      Serial.println("\nWiFi reconnected!");
    } else {
      Serial.println("\nWiFi reconnection failed!");
      delay(5000);
      return;
    }
  }

  // Send sensor data at intervals
  unsigned long currentTime = millis();
  if (currentTime - lastSendTime >= SEND_INTERVAL) {
    sendSensorData();
    lastSendTime = currentTime;
  }
  
  delay(10); // Small delay to prevent overwhelming the system
}

// ------------------------------
// SEND SENSOR DATA VIA WEBHOOK
// ------------------------------

void sendSensorData() {
  // Read sensor data
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  
  // Create JSON payload
  String jsonPayload = "{";
  jsonPayload += "\"ax\":" + String(a.acceleration.x, 2) + ",";
  jsonPayload += "\"ay\":" + String(a.acceleration.y, 2) + ",";
  jsonPayload += "\"az\":" + String(a.acceleration.z, 2) + ",";
  jsonPayload += "\"gx\":" + String(g.gyro.x, 2) + ",";
  jsonPayload += "\"gy\":" + String(g.gyro.y, 2) + ",";
  jsonPayload += "\"gz\":" + String(g.gyro.z, 2) + ",";
  jsonPayload += "\"timestamp\":\"" + String(millis()) + "\",";
  jsonPayload += "\"deviceId\":\"zensleep-band-001\"";
  jsonPayload += "}";
  
  // Send HTTP POST request
  HTTPClient http;
  http.begin(webhookURL);
  http.addHeader("Content-Type", "application/json");
  
  int httpResponseCode = http.POST(jsonPayload);
  
  if (httpResponseCode > 0) {
    Serial.print("✅ Data sent successfully. Response code: ");
    Serial.println(httpResponseCode);
    
    String response = http.getString();
    if (response.length() > 0) {
      Serial.println("Response: " + response);
    }
  } else {
    Serial.print("❌ Error sending data. Code: ");
    Serial.println(httpResponseCode);
    Serial.print("Error: ");
    Serial.println(http.errorToString(httpResponseCode));
  }
  
  http.end();
}
