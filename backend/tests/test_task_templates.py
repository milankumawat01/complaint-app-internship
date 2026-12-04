import pytest
from app.core.security import create_access_token

@pytest.mark.asyncio
async def test_create_task_template_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/task-templates", json={"name": "Washroom", "area_type": "Washroom"}, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_create_task_template_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/task-templates", json={"name": "Washroom"}, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_create_task_template_no_token(client):
    response = await client.post("/api/v1/admin/task-templates", json={"name": "Washroom", "area_type": "Washroom"})
    assert response.status_code == 401
