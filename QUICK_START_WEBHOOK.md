# Quick Start - Webhook Setup

## Your Webhook URL

**AWS API Gateway Endpoint:**
```
https://rm9blh8b1e.execute-api.ap-south-1.amazonaws.com/prod/sensor-data
```

## Setup Steps

### 1. Update Arduino Code

Open `arduino/zensleep_nat_web/zensleep_nat_web.ino` and update:

```cpp
// WiFi Credentials - UPDATE THESE
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Webhook URL - Already configured!
const char* webhookURL = "https://rm9blh8b1e.execute-api.ap-south-1.amazonaws.com/prod/sensor-data";
```

**Important:** Replace `YOUR_WIFI_SSID` and `YOUR_WIFI_PASSWORD` with your actual WiFi credentials.

### 2. Upload to ESP32

1. Open Arduino IDE
2. Select your ESP32 board
3. Upload the code
4. Open Serial Monitor (115200 baud) to see connection status

### 3. Connect in Web App

The frontend is already configured to use:
```
https://rm9blh8b1e.execute-api.ap-south-1.amazonaws.com/prod
```

**To connect:**
1. Open the web app
2. Go to Band Demo page
3. In the connection section, select "Webhook" connection type
4. The backend URL should auto-populate
5. Click "Connect"

Or programmatically:
```javascript
connectArduino('webhook', '', 'https://rm9blh8b1e.execute-api.ap-south-1.amazonaws.com/prod');
```

## How It Works

1. **ESP32** → Connects to WiFi → Sends sensor data via POST to webhook every 1 second
2. **AWS Lambda** → Receives data → Stores it (in DynamoDB or memory)
3. **Web App** → Polls AWS endpoint via GET → Retrieves latest sensor data → Displays it

## Testing

### Test ESP32 Connection
1. Upload code to ESP32
2. Open Serial Monitor
3. You should see:
   - "WiFi connected!"
   - "✅ Data sent successfully. Response code: 200"

### Test Web App
1. Open browser console
2. Connect via webhook
3. You should see:
   - "✅ Backend endpoint is reachable"
   - "🔄 Starting webhook polling for: ..."
   - Sensor data appearing in the UI

## Troubleshooting

**ESP32 can't connect to WiFi:**
- Check SSID and password are correct
- Ensure 2.4GHz WiFi (ESP32 doesn't support 5GHz)
- Check WiFi signal strength

**ESP32 can't send data:**
- Check Serial Monitor for error messages
- Verify webhook URL is correct
- Check AWS Lambda function is deployed and working
- Verify CORS is enabled in API Gateway

**Web app can't get data:**
- Check browser console for errors
- Verify AWS endpoint is accessible
- Check if Lambda function handles GET requests
- Verify CORS headers are set correctly

## AWS Lambda Function Requirements

Your Lambda function should handle:
- **POST /sensor-data** - Receive data from ESP32
- **GET /sensor-data** - Return latest sensor data to web app

If your Lambda only handles POST, you'll need to add a GET handler or create a separate endpoint.

## Next Steps

1. ✅ Update WiFi credentials in Arduino code
2. ✅ Upload code to ESP32
3. ✅ Test ESP32 connection (check Serial Monitor)
4. ✅ Connect web app via webhook
5. ✅ Verify sensor data is flowing

Enjoy your webhook-based ZenSleep Band! 🎉

