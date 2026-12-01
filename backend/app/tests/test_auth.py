import pytest

@pytest.mark.asyncio
async def test_login_success(client, test_admin):
    resp = await client.post("/api/v1/auth/admin/login", json={"email": "admin@test.com", "password": "pass"})
    assert resp.status_code == 200
    assert "access_token" in resp.json()
    assert "refresh_token" in resp.json() 
@pytest.mark.asyncio
async def test_login_bad_input(client):
    resp = await client.post("/api/v1/auth/admin/login", json={"email": "invalid-email"})
    assert resp.status_code == 422

@pytest.mark.asyncio
async def test_protected_route_no_token(client):
     
    resp = await client.get("/api/v1/admin/profile") 
    assert resp.status_code == 401
