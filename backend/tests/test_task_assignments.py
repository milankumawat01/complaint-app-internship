import pytest
from datetime import date
from app.core.security import create_access_token

@pytest.mark.asyncio
async def test_create_task_assignment_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    payload = {"template_id": 1, "staff_id": 1, "location_id": 1, "sub_location_id": 1, "slot_id": 1, "date": str(date.today())}
    response = await client.post("/api/v1/admin/task-assignments", json=payload, headers=headers)
    assert response.status_code == 200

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

@pytest.mark.asyncio
async def test_bulk_task_assignment_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    payload = {"assignments": [{"template_id": 1, "staff_id": 1, "location_id": 1, "sub_location_id": 1, "slot_id": 1, "date": str(date.today())}, {"template_id": 1, "staff_id": 2, "location_id": 1, "sub_location_id": 1, "slot_id": 2, "date": str(date.today())}]}
    response = await client.post("/api/v1/admin/task-assignments/bulk", json=payload, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_get_task_assignment_details_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/task-assignments/1", headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_get_task_assignment_details_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/task-assignments/999999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_get_task_assignment_details_no_token(client):
    response = await client.get("/api/v1/admin/task-assignments/1")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_update_task_assignment_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch("/api/v1/admin/task-assignments/1", json={"status": "IN_PROGRESS"}, headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_update_task_assignment_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch("/api/v1/admin/task-assignments/999999", json={"status": "IN_PROGRESS"}, headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_update_task_assignment_no_token(client):
    response = await client.patch("/api/v1/admin/task-assignments/1", json={"status": "IN_PROGRESS"})
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_delete_task_assignment_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete("/api/v1/admin/task-assignments/1", headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_delete_task_assignment_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete("/api/v1/admin/task-assignments/999999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_delete_task_assignment_no_token(client):
    response = await client.delete("/api/v1/admin/task-assignments/1")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_get_staff_tasks_by_date_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/staff/tasks", headers=headers)
    assert response.status_code in [200, 422]

@pytest.mark.asyncio
async def test_get_staff_tasks_by_date_no_token(client):
    response = await client.get("/api/v1/staff/tasks")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_get_staff_task_details_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/staff/tasks/1", headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_get_staff_task_details_no_token(client):
    response = await client.get("/api/v1/staff/tasks/1")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_get_staff_dashboard_summary_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/staff/dashboard/summary", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_get_staff_dashboard_summary_no_token(client):
    response = await client.get("/api/v1/staff/dashboard/summary")
    assert response.status_code == 401
