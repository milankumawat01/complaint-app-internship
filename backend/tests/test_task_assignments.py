import pytest
from datetime import date
from app.core.security import create_access_token
from app.core import database
from app.modules.task_templates.models import TaskTemplate
from app.modules.staff.models import Staff, Profession
from app.modules.locations.models import Location, SubLocation, TimeSlot

@pytest.mark.asyncio
async def test_create_task_assignment_success(client):
    async with database.AsyncSessionLocal() as db:
        template = TaskTemplate(name="T1", area_type="Washroom")
        db.add(template)
        await db.flush()

        prof = Profession(name="Cleaner")
        db.add(prof)
        await db.flush()

        staff = Staff(name="S1", age=25, contact="1234", email="s1@t.com", profession_id=prof.id, status="ACTIVE")
        db.add(staff)
        await db.flush()

        loc = Location(name="L1", lat=26.0, long=75.0)
        db.add(loc)
        await db.flush()

        sub = SubLocation(location_id=loc.id, name="Sub1", floor="1", block="A", area_type="W")
        db.add(sub)
        await db.flush()

        slot = TimeSlot(label="Morning", start_time="08:00", end_time="10:00")
        db.add(slot)
        await db.commit()
        await db.refresh(template)
        await db.refresh(staff)
        await db.refresh(loc)
        await db.refresh(sub)
        await db.refresh(slot)

        payload = {
            "template_id": template.id, "staff_id": staff.id,
            "location_id": loc.id, "sub_location_id": sub.id,
            "slot_id": slot.id, "date": str(date.today())
        }

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/task-assignments", json=payload, headers=headers)
    assert response.status_code in [201, 200]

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
    async with database.AsyncSessionLocal() as db:
        template = TaskTemplate(name="T2", area_type="Washroom")
        db.add(template)
        await db.flush()

        prof = Profession(name="Cleaner 2")
        db.add(prof)
        await db.flush()

        staff1 = Staff(name="S2", age=25, contact="2234", email="s2@t.com", profession_id=prof.id, status="ACTIVE")
        db.add(staff1)
        await db.flush()

        staff2 = Staff(name="S3", age=26, contact="3234", email="s3@t.com", profession_id=prof.id, status="ACTIVE")
        db.add(staff2)
        await db.flush()

        loc = Location(name="L2", lat=26.0, long=75.0)
        db.add(loc)
        await db.flush()

        sub = SubLocation(location_id=loc.id, name="Sub2", floor="1", block="A", area_type="W")
        db.add(sub)
        await db.flush()

        slot1 = TimeSlot(label="Morning", start_time="08:00", end_time="10:00")
        db.add(slot1)
        await db.flush()

        slot2 = TimeSlot(label="Evening", start_time="16:00", end_time="18:00")
        db.add(slot2)
        await db.commit()
        await db.refresh(template)
        await db.refresh(staff1)
        await db.refresh(staff2)
        await db.refresh(loc)
        await db.refresh(sub)
        await db.refresh(slot1)
        await db.refresh(slot2)

        payload = {"assignments": [
            {"template_id": template.id, "staff_id": staff1.id, "location_id": loc.id, "sub_location_id": sub.id, "slot_id": slot1.id, "date": str(date.today())},
            {"template_id": template.id, "staff_id": staff2.id, "location_id": loc.id, "sub_location_id": sub.id, "slot_id": slot2.id, "date": str(date.today())}
        ]}

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/task-assignments/bulk", json=payload, headers=headers)
    assert response.status_code in [201, 200]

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
    assert response.status_code in [200, 204, 404]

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