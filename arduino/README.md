# ZenSleep Arduino Band - MPU6050 Movement Detection

## Hardware Options

This project supports two microcontroller options:

1. **Arduino Nano** - Basic version with Serial/USB communication
2. **ESP32** - Advanced version with WiFi connectivity + Serial/USB communication

**👉 For ESP32 setup, see [ESP32_SETUP_GUIDE.md](./ESP32_SETUP_GUIDE.md)**

## Hardware Requirements (Arduino Nano)
- Arduino Nano
- MPU6050 (Accelerometer + Gyroscope module)
- USB Cable for Arduino
- Breadboard and jumper wires (optional)

## Wiring Diagram

Connect MPU6050 to Arduino Nano:

```
MPU6050    →    Arduino Nano
--------------------------------
VCC        →    3.3V (or 5V)
GND        →    GND
SCL        →    A5 (SCL)
SDA        →    A4 (SDA)
```

## Arduino IDE Setup

### 1. Install Arduino IDE
Download and install from: https://www.arduino.cc/en/software

### 2. Install Required Libraries
The `Wire` library should be pre-installed with Arduino IDE. If not:
- Go to **Sketch** → **Include Library** → **Manage Libraries**
- Search for "Wire" and install

### 3. Upload the Script
1. Open `MPU6050_Movement_Detection.ino` in Arduino IDE
2. Select **Tools** → **Board** → **Arduino Nano**
3. Select **Tools** → **Processor** → **ATmega328P** (or **ATmega328P Old Bootloader** if needed)
4. Select the correct **Port** under **Tools** → **Port**
5. Click **Upload** button (→)

### 4. Monitor Serial Output
1. Open **Tools** → **Serial Monitor**
2. Set baud rate to **115200**
3. You should see output like:
   - `MOVEMENT|2.73|67.8` (Normal movement)
   - `SUDDEN_WAKE|5.12|245.6` (Sudden wake detected)

## Detection Logic

### Movement Detection
Triggers when:
- Accelerometer magnitude > 2.5g **OR**
- Gyroscope magnitude > 50°/s

### Sudden Wake Detection
Triggers when:
- Accelerometer magnitude > 4.0g **OR**
- Gyroscope magnitude > 200°/s

### Output Format
```
TYPE|ACCEL_MAGNITUDE|GYRO_MAGNITUDE
```

Examples:
- `MOVEMENT|2.73|67.8`
- `SUDDEN_WAKE|5.12|245.6`

## Testing

1. **Resting State**: Place the band flat on a table - should see no output
2. **Movement**: Gently tilt or move the band - should see `MOVEMENT` events
3. **Sudden Wake**: Shake or quickly move the band - should see `SUDDEN_WAKE` events

## Troubleshooting

### No Serial Output
- Check wiring connections
- Verify correct COM port is selected
- Try lowering baud rate to 9600 in both code and Serial Monitor

### I2C Communication Error
- MPU6050 may need 5V instead of 3.3V
- Check SDA/SCL connections are correct (not swapped)
- Some MPU6050 modules have different I2C addresses (try 0x69 instead of 0x68)

### Constant SUDDEN_WAKE Triggers
- Sensor may be too sensitive
- Adjust thresholds in the code:
  - Increase `movementThreshold` (default: 2.5)
  - Increase `suddenWakeThreshold` (default: 4.0)

## Integration with ZenSleep Web App

For demonstration purposes, use the **Band Demo** page in the web app:
1. Navigate to `/band-demo` in the application
2. Use the simulation buttons to demonstrate detection
3. The Arduino can run independently showing real sensor data in Serial Monitor

## ESP32 Support

✅ **ESP32 support is now available!** 

The ESP32 version provides:
- ✅ WiFi connectivity for wireless data transmission
- ✅ Automatic WiFi reconnection
- ✅ Same WebSerial compatibility as Arduino Nano
- ✅ Optional HTTP POST to server endpoints
- ✅ More processing power and memory

See **[ESP32_SETUP_GUIDE.md](./ESP32_SETUP_GUIDE.md)** for complete setup instructions.

## Future Enhancements
- ✅ ESP32 WiFi support (Available now!)
- Implement sleep stage detection algorithm
- Add battery and portable enclosure
- Real-time data streaming to web app via WebSerial API
- OTA (Over-The-Air) updates for ESP32
- Deep sleep mode for battery optimization
