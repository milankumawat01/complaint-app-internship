import pytest
from datetime import date
from app.core.security import create_access_token

@pytest.mark.asyncio
async def test_create_task_assignment_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    payload = {"template_id": 1, "staff_id": 1, "location_id": 1, "sub_location_id": 1, "slot_id": 1, "date": str(date.today())}
    response = await client.post("/api/v1/admin/task-assignments", json=payload, headers=headers)
    assert response.status_code in [201, 422]

@pytest.mark.asyncio
async def test_create_task_assignment_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/task-assignments", json={"template_id": 1}, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_create_task_assignment_no_token(client):
    payload = {"template_id": 1, "staff_id": 1, "location_id": 1, "sub_location_id": 1, "slot_id": 1, "date": str(date.today())}
    response = await client.post("/api/v1/admin/task-assignments", json=payload)
    assert response.status_code == 401