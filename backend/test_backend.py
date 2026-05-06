#!/usr/bin/env python
"""
Test script to verify backend is working and database is set up
Run this from the backend directory: python test_backend.py
"""

import requests
import json
import sys

BASE_URL = "http://localhost:8000"

def test_backend():
    print("🔍 Testing Task Management Backend...\n")
    
    # Test 1: Check if backend is running
    print("1️⃣  Checking if backend is running...")
    try:
        response = requests.get(f"{BASE_URL}/docs", timeout=2)
        if response.status_code == 200:
            print("   ✅ Backend is running!")
        else:
            print(f"   ⚠️  Backend responded with status {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("   ❌ BACKEND NOT RUNNING!")
        print("   Start it with: uvicorn main:app --reload")
        return False
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False
    
    # Test 2: Test signup endpoint
    print("\n2️⃣  Testing signup endpoint...")
    test_user = {
        "name": "Test Admin",
        "email": "test.admin@example.com",
        "password": "testpass123",
        "role": "Admin"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/signup", json=test_user)
        if response.status_code == 200:
            user_data = response.json()
            print(f"   ✅ Signup successful!")
            print(f"   User: {user_data.get('name')} ({user_data.get('email')})")
            return user_data
        elif response.status_code == 400:
            print(f"   ⚠️  {response.json().get('detail', 'Unknown error')}")
            print("   Email might already be registered. Using existing user for login test.")
            return None
        else:
            print(f"   ❌ Error {response.status_code}: {response.json()}")
            return False
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False
    
    # Test 3: Test login endpoint
    print("\n3️⃣  Testing login endpoint...")
    login_data = {
        "email": "test.admin@example.com",
        "password": "testpass123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if response.status_code == 200:
            result = response.json()
            print(f"   ✅ Login successful!")
            print(f"   User ID: {result.get('user', {}).get('id')}")
            print(f"   Token: {result.get('token', 'No token')}")
            return True
        else:
            print(f"   ❌ Error {response.status_code}: {response.json()}")
            return False
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False

if __name__ == "__main__":
    print("=" * 50)
    print("BACKEND DIAGNOSTIC TEST")
    print("=" * 50)
    
    success = test_backend()
    
    print("\n" + "=" * 50)
    if success is False:
        print("❌ TESTS FAILED - Fix the issues above")
        sys.exit(1)
    elif success is True:
        print("✅ BACKEND IS WORKING!")
        print("Frontend should now connect successfully.")
        sys.exit(0)
    else:
        print("⚠️  BACKEND PARTIALLY WORKING")
        print("Some functionality may be limited.")
        sys.exit(0)
