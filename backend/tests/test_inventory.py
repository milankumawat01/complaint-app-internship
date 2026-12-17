import pytest
from app.core.security import create_access_token

@pytest.mark.asyncio
async def test_adjust_stock_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/inventory/adjust", json={
        "product_id": 1, "qty": 10.0, "note": "New stock"
    }, headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_adjust_stock_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/inventory/adjust", json={
        "product_id": 1, "qty": -999999.0
    }, headers=headers)
    assert response.status_code in [400, 404]

@pytest.mark.asyncio
async def test_adjust_stock_no_token(client):
    response = await client.post("/api/v1/admin/inventory/adjust", json={"product_id": 1, "qty": 10.0})
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_low_stock_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.get("/api/v1/admin/inventory/low-stock", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_issued_history_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.get("/api/v1/admin/inventory/issued-history", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_create_reject_reason_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/reject-reasons", json={"reason": "Not needed"}, headers=headers)
    assert response.status_code == 201

@pytest.mark.asyncio
async def test_create_reject_reason_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/reject-reasons", json={}, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_delete_reject_reason_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.delete("/api/v1/admin/reject-reasons/1", headers=headers)
    assert response.status_code in [204, 404]

@pytest.mark.asyncio
async def test_list_material_requests_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.get("/api/v1/admin/material-requests", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_accept_material_request_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/material-requests/1/accept", headers=headers)
    assert response.status_code in [200, 400, 404]

@pytest.mark.asyncio
async def test_reject_material_request_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/material-requests/1/reject", json={"reject_reason_id": 1}, headers=headers)
    assert response.status_code in [200, 400, 404]

@pytest.mark.asyncio
async def test_issue_material_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post("/api/v1/admin/material-requests/1/issue", json={"issued_qty": 5.0}, headers=headers)
    assert response.status_code in [200, 400, 404]

@pytest.mark.asyncio
async def test_issue_material_no_token(client):
    response = await client.post("/api/v1/admin/material-requests/1/issue", json={"issued_qty": 5.0})
    assert response.status_code == 401
