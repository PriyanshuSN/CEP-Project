import requests
import json

BASE_URL = 'http://localhost:5000/api/v1'

def test_flow():
    print("1. Testing Login as Donor...")
    res = requests.post(f"{BASE_URL}/auth/login", json={
        "email": "donor@test.com",
        "password": "password123"
    })
    print("Login Response:", res.status_code, res.text)
    
    if res.status_code != 200:
        return
        
    token = res.json().get('access_token')
    
    print("\n2. Testing Create Donation...")
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "food_description": "Test Sandwiches",
        "quantity": "50 boxes",
        "preparation_time": "2026-08-12T03:03:00.000Z",
        "expiry_time": "2026-08-13T00:35:00.000Z",
        "pickup_lat": 18.5204,
        "pickup_lng": 73.8567
    }
    
    res = requests.post(f"{BASE_URL}/donations", json=data, headers=headers)
    print("Create Donation Response:", res.status_code, res.text)

if __name__ == '__main__':
    test_flow()
