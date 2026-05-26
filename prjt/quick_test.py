#!/usr/bin/env python3
import requests
import time

# Wait for server to be ready
time.sleep(2)

BASE_URL = "http://127.0.0.1:5000"
tests_passed = 0
tests_failed = 0

# Test 1: Home page
try:
    r = requests.get(f"{BASE_URL}/")
    if r.status_code == 200:
        print("✓ Home page: PASS")
        tests_passed += 1
    else:
        print(f"✗ Home page: FAIL (Status {r.status_code})")
        tests_failed += 1
except Exception as e:
    print(f"✗ Home page: ERROR - {e}")
    tests_failed += 1

# Test 2: CO2 endpoint
try:
    r = requests.get(f"{BASE_URL}/api/co2")
    if r.status_code == 200 and 'co2' in r.json():
        print(f"✓ CO2 endpoint: PASS - {r.json()}")
        tests_passed += 1
    else:
        print(f"✗ CO2 endpoint: FAIL")
        tests_failed += 1
except Exception as e:
    print(f"✗ CO2 endpoint: ERROR - {e}")
    tests_failed += 1

# Test 3: Points endpoint
try:
    r = requests.get(f"{BASE_URL}/api/points")
    if r.status_code == 200 and 'points' in r.json():
        print(f"✓ Points endpoint: PASS - {r.json()}")
        tests_passed += 1
    else:
        print(f"✗ Points endpoint: FAIL")
        tests_failed += 1
except Exception as e:
    print(f"✗ Points endpoint: ERROR - {e}")
    tests_failed += 1

# Test 4: Monthly consumption
try:
    r = requests.get(f"{BASE_URL}/api/consumption/monthly")
    if r.status_code == 200 and isinstance(r.json(), list):
        print(f"✓ Monthly consumption: PASS - {len(r.json())} months")
        tests_passed += 1
    else:
        print(f"✗ Monthly consumption: FAIL")
        tests_failed += 1
except Exception as e:
    print(f"✗ Monthly consumption: ERROR - {e}")
    tests_failed += 1

# Test 5: Registration (should fail - email already exists)
try:
    payload = {
        "name": "Test",
        "email": "test@test.com",
        "password": "test123"
    }
    r = requests.post(f"{BASE_URL}/api/auth/register", json=payload)
    if r.status_code in [201, 400]:
        print(f"✓ Registration: PASS - {r.status_code}")
        tests_passed += 1
    else:
        print(f"✗ Registration: FAIL - {r.status_code}")
        tests_failed += 1
except Exception as e:
    print(f"✗ Registration: ERROR - {e}")
    tests_failed += 1

print(f"\n{'='*50}")
print(f"RESULTS: {tests_passed} passed, {tests_failed} failed")
print(f"{'='*50}")
