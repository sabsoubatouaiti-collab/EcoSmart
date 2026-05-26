#!/usr/bin/env python3
"""
IoT Data Tester
Quick testing script for the IoT data endpoints
"""

import requests
import json
from datetime import datetime

SERVER_URL = "http://127.0.0.1:5000"

def test_iot_data_endpoint():
    """Test sending a single IoT data point"""
    print("\n" + "=" * 60)
    print("  Testing: POST /api/iot-data")
    print("=" * 60)
    
    payload = {
        "device_id": "ESP32_TEST",
        "device_name": "Test Device",
        "consumption_value": 42.5,
        "timestamp": datetime.now().isoformat()
    }
    
    print(f"\nSending payload:")
    print(json.dumps(payload, indent=2))
    
    try:
        response = requests.post(
            f"{SERVER_URL}/api/iot-data",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=5
        )
        
        print(f"\n✓ Status Code: {response.status_code}")
        print(f"Response:")
        print(json.dumps(response.json(), indent=2))
        
        return response.status_code == 201
    
    except requests.exceptions.ConnectionError:
        print(f"\n✗ Error: Cannot connect to {SERVER_URL}")
        print("Make sure Flask server is running: python app.py")
        return False
    except Exception as e:
        print(f"\n✗ Error: {e}")
        return False

def test_get_iot_devices():
    """Test retrieving IoT device data"""
    print("\n" + "=" * 60)
    print("  Testing: GET /api/iot-devices")
    print("=" * 60)
    
    try:
        response = requests.get(
            f"{SERVER_URL}/api/iot-devices",
            timeout=5
        )
        
        print(f"\n✓ Status Code: {response.status_code}")
        print(f"Response:")
        print(json.dumps(response.json(), indent=2))
        
        return response.status_code == 200
    
    except requests.exceptions.ConnectionError:
        print(f"\n✗ Error: Cannot connect to {SERVER_URL}")
        return False
    except Exception as e:
        print(f"\n✗ Error: {e}")
        return False

def test_clear_iot_data():
    """Test clearing IoT data"""
    print("\n" + "=" * 60)
    print("  Testing: POST /api/iot-data/clear")
    print("=" * 60)
    
    try:
        response = requests.post(
            f"{SERVER_URL}/api/iot-data/clear",
            timeout=5
        )
        
        print(f"\n✓ Status Code: {response.status_code}")
        print(f"Response:")
        print(json.dumps(response.json(), indent=2))
        
        return response.status_code == 200
    
    except requests.exceptions.ConnectionError:
        print(f"\n✗ Error: Cannot connect to {SERVER_URL}")
        return False
    except Exception as e:
        print(f"\n✗ Error: {e}")
        return False

def main():
    print("\n" + "=" * 60)
    print("  EcoEnergy Pro - IoT Data Endpoint Tester")
    print("=" * 60)
    print(f"\n🌐 Testing server at: {SERVER_URL}")
    print("\nThis script will test:")
    print("  1. POST /api/iot-data - Send IoT data")
    print("  2. GET /api/iot-devices - Retrieve devices")
    print("  3. POST /api/iot-data/clear - Clear data")
    
    print("\n" + "=" * 60)
    
    # Run tests
    test1 = test_iot_data_endpoint()
    test2 = test_get_iot_devices()
    test3 = test_clear_iot_data()
    
    # Summary
    print("\n" + "=" * 60)
    print("  Test Summary")
    print("=" * 60)
    print(f"✓ POST /api/iot-data:     {'PASSED' if test1 else 'FAILED'}")
    print(f"✓ GET /api/iot-devices:   {'PASSED' if test2 else 'FAILED'}")
    print(f"✓ POST /api/iot-data/clear: {'PASSED' if test3 else 'FAILED'}")
    
    if test1 and test2 and test3:
        print("\n✅ All tests PASSED! IoT endpoints are working correctly.")
    else:
        print("\n❌ Some tests FAILED. Please check the errors above.")
    
    print("=" * 60 + "\n")

if __name__ == "__main__":
    main()
