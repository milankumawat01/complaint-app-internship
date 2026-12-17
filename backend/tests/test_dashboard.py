import pytest
from app.core.security import create_access_token

@pytest.mark.asyncio
async def test_admin_dashboard_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/dashboard", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_admin_dashboard_no_token(client):
    response = await client.get("/api/v1/admin/dashboard")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_task_execution_dashboard_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/task-executions/dashboard", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_inventory_dashboard_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/inventory/dashboard", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_export_complaints_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/exports/complaints", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_export_complaints_no_token(client):
    response = await client.get("/api/v1/admin/exports/complaints")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_export_task_executions_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/exports/task-executions", headers=headers)
    assert response.status_code == 200
