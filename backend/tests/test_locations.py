import pytest

@pytest.mark.asyncio
async def test_create_location_success(client, test_admin):
    login_resp = await client.post("/api/v1/auth/admin/login", json={"email": "admin@test.com", "password": "pass"})
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.post("/api/v1/admin/locations", json={
        "name": "Tower A",
        "lat": 26.9124,
        "long": 75.7873
    }, headers=headers)
    
    assert resp.status_code == 200
    assert resp.json()["name"] == "Tower A"

@pytest.mark.asyncio
async def test_create_location_bad_input(client, test_admin):
    login_resp = await client.post("/api/v1/auth/admin/login", json={"email": "admin@test.com", "password": "pass"})
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.post("/api/v1/admin/locations", json={
        "name": "Tower B",
        "lat": -100.0,
        "long": 75.7873
    }, headers=headers)
    
    assert resp.status_code == 422

@pytest.mark.asyncio
async def test_create_location_no_token(client):
    resp = await client.post("/api/v1/admin/locations", json={
        "name": "Tower C",
        "lat": 26.9124,
        "long": 75.7873
    })
    
    assert resp.status_code == 401
