#!/usr/bin/env python3
"""
Test script to verify all API endpoints are working
"""

import requests
import json
import time

BASE_URL = "http://127.0.0.1:5000"

def test_endpoints():
    """Test all API endpoints"""
    results = []
    
    # Test 1: Home page
    print("Testing home page...")
    try:
        r = requests.get(f"{BASE_URL}/")
        results.append(("GET /", r.status_code, "✓" if r.status_code == 200 else "✗"))
        print(f"  Status: {r.status_code}")
    except Exception as e:
        results.append(("GET /", "ERROR", str(e)))
        print(f"  Error: {e}")
    
    # Test 2: Monthly consumption
    print("\nTesting monthly consumption endpoint...")
    try:
        r = requests.get(f"{BASE_URL}/api/consumption/monthly")
        results.append(("GET /api/consumption/monthly", r.status_code, "✓" if r.status_code == 200 else "✗"))
        print(f"  Status: {r.status_code}")
        print(f"  Data: {r.json()[:1] if r.json() else 'empty'}")
    except Exception as e:
        results.append(("GET /api/consumption/monthly", "ERROR", str(e)))
        print(f"  Error: {e}")
    
    # Test 3: Real-time consumption
    print("\nTesting real-time consumption endpoint...")
    try:
        r = requests.get(f"{BASE_URL}/api/consumption/real_time")
        results.append(("GET /api/consumption/real_time", r.status_code, "✓" if r.status_code == 200 else "✗"))
        print(f"  Status: {r.status_code}")
        print(f"  Data points: {len(r.json())}")
    except Exception as e:
        results.append(("GET /api/consumption/real_time", "ERROR", str(e)))
        print(f"  Error: {e}")
    
    # Test 4: Points
    print("\nTesting points endpoint...")
    try:
        r = requests.get(f"{BASE_URL}/api/points")
        results.append(("GET /api/points", r.status_code, "✓" if r.status_code == 200 else "✗"))
        print(f"  Status: {r.status_code}")
        print(f"  Data: {r.json()}")
    except Exception as e:
        results.append(("GET /api/points", "ERROR", str(e)))
        print(f"  Error: {e}")
    
    # Test 5: CO2
    print("\nTesting CO2 endpoint...")
    try:
        r = requests.get(f"{BASE_URL}/api/co2")
        results.append(("GET /api/co2", r.status_code, "✓" if r.status_code == 200 else "✗"))
        print(f"  Status: {r.status_code}")
        print(f"  Data: {r.json()}")
    except Exception as e:
        results.append(("GET /api/co2", "ERROR", str(e)))
        print(f"  Error: {e}")
    
    # Test 6: Trends
    print("\nTesting trends endpoint...")
    try:
        r = requests.get(f"{BASE_URL}/api/trends")
        results.append(("GET /api/trends", r.status_code, "✓" if r.status_code == 200 else "✗"))
        print(f"  Status: {r.status_code}")
        data = r.json()
        print(f"  Months: {len(data.get('labels', []))}")
    except Exception as e:
        results.append(("GET /api/trends", "ERROR", str(e)))
        print(f"  Error: {e}")
    
    # Test 7: Register
    print("\nTesting registration endpoint...")
    try:
        payload = {
            "name": "Test User",
            "email": "test@example.com",
            "password": "TestPassword123"
        }
        r = requests.post(f"{BASE_URL}/api/auth/register", json=payload)
        results.append(("POST /api/auth/register", r.status_code, "✓" if r.status_code in [201, 400] else "✗"))
        print(f"  Status: {r.status_code}")
        print(f"  Response: {r.json()}")
    except Exception as e:
        results.append(("POST /api/auth/register", "ERROR", str(e)))
        print(f"  Error: {e}")
    
    # Test 8: Login
    print("\nTesting login endpoint...")
    try:
        payload = {
            "email": "toiaitisabrin@gmail.com",
            "password": "sabrine23"
        }
        r = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
        results.append(("POST /api/auth/login", r.status_code, "✓" if r.status_code in [200, 401] else "✗"))
        print(f"  Status: {r.status_code}")
        print(f"  Response: {r.json()}")
    except Exception as e:
        results.append(("POST /api/auth/login", "ERROR", str(e)))
        print(f"  Error: {e}")
    
    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    for endpoint, status, result in results:
        print(f"{endpoint:40} {str(status):10} {result}")
    
    passed = sum(1 for _, _, r in results if r == "✓")
    total = len(results)
    print(f"\nPassed: {passed}/{total}")

if __name__ == '__main__':
    print("Waiting for server to fully start...")
    time.sleep(3)
    test_endpoints()
