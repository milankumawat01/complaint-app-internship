import pytest

@pytest.mark.asyncio
async def test_list_admins_success(client, test_admin):
   
    login_resp = await client.post("/api/v1/auth/admin/login", json={"email": "admin@test.com", "password": "pass"})
    token = login_resp.json()["access_token"]
    

    headers = {"Authorization": f"Bearer {token}"}
    resp = await client.get("/api/v1/admin/", headers=headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)

@pytest.mark.asyncio
async def test_list_admins_no_token(client):
 
    resp = await client.get("/api/v1/admin/")
    assert resp.status_code == 401

@pytest.mark.asyncio
async def test_create_admin_bad_input(client, test_admin):
    login_resp = await client.post("/api/v1/auth/admin/login", json={"email": "admin@test.com", "password": "pass"})
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    
    resp = await client.post("/api/v1/admin/", json={"email": "not-an-email", "password": "123"}, headers=headers)
<<<<<<< HEAD
    assert resp.status_code == 422
=======
    assert resp.status_code == 422
>>>>>>> 50e5c2d6f77ab7b97c4b2da01d461c1b78a7f433
