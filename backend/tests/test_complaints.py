from app.core.security import create_access_token, hash_password
import pytest
from app.core.security import create_access_token
from app.core import database
from app.modules.complaints.models import Complaint, ComplaintType
from app.modules.staff.models import Staff, Profession


@pytest.mark.asyncio
async def test_public_submit_complaint_success(client):
    async with database.AsyncSessionLocal() as db:
        c_type = ComplaintType(name="General")
        db.add(c_type)
        await db.commit()
        type_id = c_type.id
    response = await client.post("/api/v1/public/complaints", json={
        "name": "Test", "contact": "123", "block": "A", "type_id": type_id, "description": "Issue"
    })
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_public_submit_complaint_bad_input(client):
    response = await client.post("/api/v1/public/complaints", json={"name": "Test"})
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_track_complaint_success(client):
    async with database.AsyncSessionLocal() as db:
        c_type = ComplaintType(name="Tracking")
        db.add(c_type)
        await db.commit()
        comp = Complaint(number=9999, name="Track", contact="123", block="A", type_id=c_type.id, description="Check")
        db.add(comp)
        await db.commit()
    response = await client.get("/api/v1/public/complaints/track?number=9999")
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_track_complaint_bad_input(client):
    response = await client.get("/api/v1/public/complaints/track?number=999999")
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_resident_submit_complaint_success(client):
    async with database.AsyncSessionLocal() as db:
        c_type = ComplaintType(name="Resident")
        db.add(c_type)
        await db.commit()
        type_id = c_type.id
    token = create_access_token({"sub": "3", "role": "resident"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/resident/complaints", json={
        "name": "Res", "contact": "123", "block": "A", "type_id": type_id, "description": "Fix"
    }, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_resident_submit_complaint_bad_input(client):
    token = create_access_token({"sub": "3", "role": "resident"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/resident/complaints", json={"name": "Res"}, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_resident_submit_complaint_no_token(client):
    response = await client.post("/api/v1/resident/complaints", json={
        "name": "Res", "contact": "123", "block": "A", "type_id": 1, "description": "Fix"
    })
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_list_complaints_admin_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/complaints?page=1", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_list_complaints_admin_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/complaints?page=0", headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_list_complaints_admin_no_token(client):
    response = await client.get("/api/v1/admin/complaints")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_complaint_counts_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/complaints/counts", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_complaint_counts_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/complaints/counts?invalid=1", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_complaint_counts_no_token(client):
    response = await client.get("/api/v1/admin/complaints/counts")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_complaints_end_to_end_flow(client):
    async with database.AsyncSessionLocal() as db:
        c_type = ComplaintType(name="E2E Type")
        db.add(c_type)
        await db.flush()

        prof = Profession(name="E2E Plumber")
        db.add(prof)
        await db.flush()

        staff = Staff(name="E2E Staff", age=30, contact="9998887770", email="e2e@staff.com", profession_id=prof.id)
        db.add(staff)
        await db.commit()
        await db.refresh(c_type)
        await db.refresh(staff)
        type_id = c_type.id
        staff_id = staff.id

    res_token = create_access_token({"sub": "99", "role": "resident"})
    res_headers = {"Authorization": f"Bearer {res_token}"}

    res_response = await client.post("/api/v1/resident/complaints", json={
        "name": "E2E User", "contact": "1231231234", "block": "B", "type_id": type_id, "description": "Broken E2E"
    }, headers=res_headers)
    assert res_response.status_code == 200
    complaint_id = res_response.json()["id"]

    admin_token = create_access_token({"sub": "1", "role": "admin"})
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    assign_response = await client.post(f"/api/v1/admin/complaints/{complaint_id}/assign", json={
        "staff_id": staff_id
    }, headers=admin_headers)
    assert assign_response.status_code == 200

    staff_token = create_access_token({"sub": str(staff_id), "role": "staff"})
    staff_headers = {"Authorization": f"Bearer {staff_token}"}

    start_response = await client.post(f"/api/v1/staff/complaints/{complaint_id}/start", headers=staff_headers)
    assert start_response.status_code == 200
    assert start_response.json()["status"] == "IN_PROGRESS"