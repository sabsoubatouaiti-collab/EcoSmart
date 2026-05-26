# EcoEnergy Pro - IoT Integration Documentation

## Overview
Your Flask application now supports IoT devices (ESP32, Arduino, Raspberry Pi, etc.) to send real-time energy consumption data. The data is automatically processed and reflected in the dashboard.

## 🚀 Quick Start

### 1. Flask Server Running
```bash
python app.py
```
Server runs on: `http://127.0.0.1:5000`

### 2. Simulate IoT Devices (Terminal 2)
```bash
python iot_simulator.py
```
This simulates 5 ESP32 devices sending data every 5 seconds.

### 3. Test Endpoints (Terminal 3)
```bash
python test_iot.py
```
Validates all IoT endpoints are working correctly.

---

## 📡 API Endpoints

### 1. POST `/api/iot-data` - Receive IoT Data
**Send real-time energy consumption from IoT devices**

**Request:**
```json
{
    "device_id": "ESP32_001",
    "device_name": "Living Room Sensor",
    "consumption_value": 45.5,
    "timestamp": "2026-04-25T14:30:00"
}
```

**Parameters:**
- `device_id` (string, required): Unique identifier for the device
- `device_name` (string, required): Human-readable device name
- `consumption_value` (number, required): Energy consumption in kWh
- `timestamp` (string, optional): ISO format timestamp (auto-generated if not provided)

**Response (Success - 201):**
```json
{
    "success": true,
    "message": "Données reçues de Living Room Sensor",
    "data_received": {
        "device_id": "ESP32_001",
        "device_name": "Living Room Sensor",
        "consumption_value": 45.5,
        "timestamp": "2026-04-25T14:30:00"
    },
    "real_time_hour": 14
}
```

**Response (Error - 400):**
```json
{
    "success": false,
    "message": "Données manquantes. Requis: device_id, device_name, consumption_value"
}
```

**cURL Example:**
```bash
curl -X POST http://127.0.0.1:5000/api/iot-data \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "ESP32_001",
    "device_name": "Living Room",
    "consumption_value": 35.2
  }'
```

**Python Example:**
```python
import requests

payload = {
    "device_id": "ESP32_001",
    "device_name": "Living Room",
    "consumption_value": 35.2
}

response = requests.post(
    "http://127.0.0.1:5000/api/iot-data",
    json=payload
)
print(response.json())
```

---

### 2. GET `/api/iot-devices` - Get All IoT Devices
**Retrieve information about all connected IoT devices and their last readings**

**Response (Success - 200):**
```json
{
    "success": true,
    "devices": [
        {
            "device_id": "ESP32_001",
            "device_name": "Living Room",
            "last_reading": 42.5,
            "last_timestamp": "2026-04-25T14:35:12.123456",
            "total_readings": 15
        },
        {
            "device_id": "ESP32_002",
            "device_name": "Kitchen",
            "last_reading": 58.3,
            "last_timestamp": "2026-04-25T14:35:10.987654",
            "total_readings": 15
        }
    ],
    "total_entries": 30
}
```

**cURL Example:**
```bash
curl http://127.0.0.1:5000/api/iot-devices
```

---

### 3. POST `/api/iot-data/clear` - Clear All IoT Data
**Clear all IoT device data (useful for testing)**

**Response (Success - 200):**
```json
{
    "success": true,
    "message": "Données IoT effacées"
}
```

**cURL Example:**
```bash
curl -X POST http://127.0.0.1:5000/api/iot-data/clear
```

---

## 💻 ESP32 Arduino Code Example

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi credentials
const char* ssid = "YOUR_SSID";
const char* password = "YOUR_PASSWORD";

// Server settings
const char* serverName = "http://192.168.X.X:5000/api/iot-data";
String deviceID = "ESP32_LIVING_ROOM";
String deviceName = "Living Room Sensor";

void setup() {
    Serial.begin(115200);
    WiFi.begin(ssid, password);
    
    // Wait for WiFi connection
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("\nWiFi connected!");
}

void loop() {
    if (WiFi.connected()) {
        // Read consumption from sensor (example)
        float consumption = readSensor();
        
        // Create JSON payload
        DynamicJsonDocument doc(200);
        doc["device_id"] = deviceID;
        doc["device_name"] = deviceName;
        doc["consumption_value"] = consumption;
        
        // Send to server
        HTTPClient http;
        http.begin(serverName);
        http.addHeader("Content-Type", "application/json");
        
        String jsonData;
        serializeJson(doc, jsonData);
        
        int httpResponseCode = http.POST(jsonData);
        
        if (httpResponseCode > 0) {
            Serial.println("Data sent successfully!");
            Serial.println(http.getString());
        } else {
            Serial.println("Error sending data");
        }
        
        http.end();
    }
    
    delay(5000); // Send every 5 seconds
}

float readSensor() {
    // Replace with your actual sensor reading
    return random(10, 50) + random(0, 100) / 100.0;
}
```

---

## 📊 Dashboard Integration

The dashboard automatically updates when new IoT data arrives:

1. **Real-time Graph**: Updated with current hour consumption
2. **Device Status**: View all connected IoT devices and their latest readings
3. **Historical Data**: All IoT data is stored (last 100 entries kept)

---

## 🔧 Scripts Overview

### `iot_simulator.py`
- Simulates 5 ESP32 devices
- Sends data every 5 seconds
- Time-based consumption patterns (higher during day, lower at night)
- Useful for testing and development

**Features:**
- ✓ Realistic consumption values with variance
- ✓ Time-aware consumption patterns
- ✓ Multiple device simulation
- ✓ Error handling and retry logic
- ✓ Live statistics display

### `test_iot.py`
- Tests all IoT endpoints
- Validates server connectivity
- Confirms data reception
- Shows endpoint responses

**Run:**
```bash
python test_iot.py
```

---

## 📁 Data Storage

IoT data is stored in `data/consumption.json`:

```json
{
    "monthly": [...],
    "real_time": [...],
    "iot_devices": [
        {
            "device_id": "ESP32_001",
            "device_name": "Living Room",
            "consumption_value": 45.5,
            "timestamp": "2026-04-25T14:30:00"
        },
        ...
    ]
}
```

**Note:** The latest 100 IoT entries are kept to prevent unbounded growth.

---

## ⚙️ Configuration

### Modify Simulated Devices
Edit `IOT_DEVICES` in `iot_simulator.py`:

```python
IOT_DEVICES = [
    {
        "device_id": "ESP32_001",
        "device_name": "Living Room",
        "base_consumption": 15,      # Base kWh value
        "variance": 5                # Random variation ±
    },
    ...
]
```

### Change Polling Interval
In `iot_simulator.py`, modify:
```python
time.sleep(5)  # Change 5 to desired seconds
```

---

## 🐛 Troubleshooting

### Connection Error
```
✗ Connection Error: Cannot reach server at http://127.0.0.1:5000
```
**Solution:** Make sure Flask server is running in another terminal:
```bash
python app.py
```

### Invalid JSON
```
"Format JSON invalide"
```
**Solution:** Ensure payload is valid JSON and contains required fields.

### Server Timeout
```
✗ Timeout Error: Server took too long to respond
```
**Solution:** Check server performance or increase timeout in scripts.

---

## 📈 Performance Notes

- ✓ Can handle multiple devices simultaneously
- ✓ Data is automatically aggregated by hour
- ✓ Memory efficient (keeps only last 100 entries)
- ✓ Thread-safe JSON file operations
- ✓ Supports up to 24 hourly readings

---

## 🔐 Security Notes (Production)

For production deployment:
1. Add authentication tokens to API requests
2. Validate device IDs against a whitelist
3. Implement rate limiting
4. Use HTTPS instead of HTTP
5. Add database instead of JSON files
6. Hash consumption values if sensitive
7. Implement proper error logging

---

## 📞 API Response Codes

| Code | Meaning |
|------|---------|
| 200  | OK - Request successful |
| 201  | Created - Data successfully received |
| 400  | Bad Request - Invalid payload |
| 500  | Server Error - Internal issue |

---

## ✅ Verification Checklist

- [ ] Flask server running on port 5000
- [ ] IoT routes added to app.py
- [ ] consumption.json has iot_devices array
- [ ] iot_simulator.py ready to use
- [ ] test_iot.py passes all tests
- [ ] Dashboard updates with new data

---

## 📝 Next Steps

1. **Test locally** with `iot_simulator.py`
2. **Verify data** with `test_iot.py`
3. **Integrate ESP32** using Arduino code example
4. **Monitor dashboard** for real-time updates
5. **Scale** to production with proper security

---

Enjoy your IoT-enabled EcoEnergy Pro application! 🚀
