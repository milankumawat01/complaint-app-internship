import pytest
from app.core.security import create_access_token

@pytest.mark.asyncio
async def test_create_unit_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/units", json={
        "name": "Litre", "short_name": "L"
    }, headers=headers)
    assert response.status_code == 201

@pytest.mark.asyncio
async def test_create_unit_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/units", json={
        "name": "Litre"
    }, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_create_unit_no_token(client):
    response = await client.post("/api/v1/admin/units", json={
        "name": "Litre", "short_name": "L"
    })
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_list_units_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.get("/api/v1/admin/units", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)
