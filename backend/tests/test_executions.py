import pytest
from app.core.security import create_access_token

@pytest.mark.asyncio
async def test_list_executions_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/task-executions", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_approve_execution_no_token(client):
    response = await client.post("/api/v1/admin/task-executions/1/approve")
    assert response.status_code == 401
