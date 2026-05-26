#!/usr/bin/env python3
"""Test forgot password functionality"""
import requests
import time

time.sleep(2)

BASE_URL = "http://127.0.0.1:5000"

print("=" * 60)
print("🔐 TEST FORGOT PASSWORD FUNCTIONALITY")
print("=" * 60)

# Test 1: Request password reset
print("\n1️⃣ Testing password reset request...")
try:
    response = requests.post(f"{BASE_URL}/api/auth/request-password-reset", 
        json={"email": "toiaitisabrin@gmail.com"}
    )
    data = response.json()
    if response.status_code == 200 and data.get('success'):
        reset_code = data.get('reset_code')
        print(f"✅ Reset code generated: {reset_code}")
        
        # Test 2: Reset password with code
        print("\n2️⃣ Testing password reset...")
        response = requests.post(f"{BASE_URL}/api/auth/reset-password",
            json={
                "email": "toiaitisabrin@gmail.com",
                "reset_code": reset_code,
                "new_password": "newpass123"
            }
        )
        data = response.json()
        if response.status_code == 200 and data.get('success'):
            print(f"✅ Password reset successful!")
            
            # Test 3: Try to login with new password
            print("\n3️⃣ Testing login with new password...")
            response = requests.post(f"{BASE_URL}/api/auth/login",
                json={
                    "email": "toiaitisabrin@gmail.com",
                    "password": "newpass123"
                }
            )
            data = response.json()
            if response.status_code == 200 and data.get('success'):
                print(f"✅ Login with new password successful!")
                print(f"   User: {data['user']['name']}")
            else:
                print(f"❌ Login failed: {data.get('message')}")
        else:
            print(f"❌ Password reset failed: {data.get('message')}")
    else:
        print(f"❌ Reset request failed: {data.get('message')}")
except Exception as e:
    print(f"❌ Error: {e}")

print("\n" + "=" * 60)
print("✅ FORGOT PASSWORD TEST COMPLETE")
print("=" * 60)
