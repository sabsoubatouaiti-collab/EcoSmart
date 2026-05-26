#!/usr/bin/env python3
"""
ESP32 IoT Data Simulator
Simulates multiple ESP32 energy sensors sending real-time consumption data
to the Flask application via the /api/iot-data endpoint.

Usage:
    python iot_simulator.py
"""

import requests
import json
import time
import random
from datetime import datetime

# Configuration
SERVER_URL = "http://127.0.0.1:5000"
API_ENDPOINT = f"{SERVER_URL}/api/iot-data"

# Simulated IoT Devices (ESP32 sensors)
IOT_DEVICES = [
    {
        "device_id": "ESP32_001",
        "device_name": "Living Room",
        "base_consumption": 15,
        "variance": 5
    },
    {
        "device_id": "ESP32_002",
        "device_name": "Kitchen",
        "base_consumption": 25,
        "variance": 8
    },
    {
        "device_id": "ESP32_003",
        "device_name": "Bedroom",
        "base_consumption": 12,
        "variance": 4
    },
    {
        "device_id": "ESP32_004",
        "device_name": "Bathroom",
        "base_consumption": 8,
        "variance": 3
    },
    {
        "device_id": "ESP32_005",
        "device_name": "Garage",
        "base_consumption": 20,
        "variance": 6
    }
]

def send_iot_data(device_id, device_name, consumption_value):
    """
    Send IoT data to the Flask server
    """
    payload = {
        "device_id": device_id,
        "device_name": device_name,
        "consumption_value": consumption_value,
        "timestamp": datetime.now().isoformat()
    }
    
    try:
        response = requests.post(
            API_ENDPOINT,
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=5
        )
        
        if response.status_code == 201:
            data = response.json()
            print(f"✓ [{datetime.now().strftime('%H:%M:%S')}] {device_name}: {consumption_value:.2f} kWh")
            return True
        else:
            print(f"✗ Error ({response.status_code}): {response.text}")
            return False
    
    except requests.exceptions.ConnectionError:
        print(f"✗ Connection Error: Cannot reach server at {SERVER_URL}")
        print(f"  Make sure Flask server is running: python app.py")
        return False
    except requests.exceptions.Timeout:
        print(f"✗ Timeout Error: Server took too long to respond")
        return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def generate_consumption_value(base_consumption, variance):
    """
    Generate realistic consumption values with random variation
    Simulates real sensor readings
    """
    return base_consumption + random.uniform(-variance, variance)

def simulate_time_based_consumption(base_consumption, variance):
    """
    Simulate realistic time-based consumption patterns
    Higher consumption during day, lower at night
    """
    current_hour = datetime.now().hour
    
    # Night hours (0-6): 30% of base consumption
    if 0 <= current_hour < 6:
        consumption = base_consumption * 0.3
    # Morning (6-9): 80% of base consumption
    elif 6 <= current_hour < 9:
        consumption = base_consumption * 0.8
    # Day (9-18): 100% of base consumption
    elif 9 <= current_hour < 18:
        consumption = base_consumption
    # Evening (18-22): 120% of base consumption
    elif 18 <= current_hour < 22:
        consumption = base_consumption * 1.2
    # Late night (22-24): 50% of base consumption
    else:
        consumption = base_consumption * 0.5
    
    # Add random variance
    consumption += random.uniform(-variance, variance)
    return max(0.1, consumption)  # Ensure positive value

def main():
    """
    Main simulator loop - sends data every 5 seconds
    """
    print("=" * 60)
    print("  ESP32 IoT Data Simulator - EcoEnergy Pro")
    print("=" * 60)
    print(f"\n🌐 Server: {SERVER_URL}")
    print(f"📡 Endpoint: {API_ENDPOINT}")
    print(f"🔌 Simulating {len(IOT_DEVICES)} IoT devices\n")
    
    print("Devices:")
    for device in IOT_DEVICES:
        print(f"  • {device['device_name']:15} ({device['device_id']})")
    
    print("\n" + "=" * 60)
    print("Starting data transmission... (Press Ctrl+C to stop)\n")
    
    iteration = 0
    success_count = 0
    error_count = 0
    
    try:
        while True:
            iteration += 1
            print(f"\n--- Iteration {iteration} @ {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} ---")
            
            # Send data from each device
            for device in IOT_DEVICES:
                # Use time-based consumption for realistic simulation
                consumption = simulate_time_based_consumption(
                    device['base_consumption'],
                    device['variance']
                )
                
                success = send_iot_data(
                    device['device_id'],
                    device['device_name'],
                    consumption
                )
                
                if success:
                    success_count += 1
                else:
                    error_count += 1
                
                # Small delay between requests
                time.sleep(0.2)
            
            # Wait before next iteration
            print(f"\n⏳ Waiting 5 seconds before next transmission...", end="")
            for i in range(5):
                time.sleep(1)
                print(".", end="", flush=True)
            print("\n")
    
    except KeyboardInterrupt:
        print("\n\n" + "=" * 60)
        print("  Simulator stopped by user")
        print("=" * 60)
        print(f"\n📊 Statistics:")
        print(f"  • Total iterations: {iteration}")
        print(f"  • Successful sends: {success_count}")
        print(f"  • Failed sends: {error_count}")
        print(f"  • Total data points: {len(IOT_DEVICES) * iteration}")
        print("\n✓ Thank you for using ESP32 IoT Simulator!\n")

if __name__ == "__main__":
    main()
