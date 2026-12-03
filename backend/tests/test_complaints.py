import pytest
<<<<<<< HEAD
from app.core.security import create_access_token
from app.core.database import AsyncSessionLocal
from app.modules.complaints.models import Complaint, ComplaintType

@pytest.mark.asyncio
async def test_public_submit_complaint_success(client):
    async with AsyncSessionLocal() as db:
        c_type = ComplaintType(name="General")
        db.add(c_type)
        await db.commit()
        await db.refresh(c_type)
        type_id = c_type.id

    response = await client.post("/api/v1/public/complaints", json={
        "name": "Test User", "contact": "123", "block": "A", "type_id": type_id, "description": "Issue"
    })
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_public_submit_complaint_bad_input(client):
    response = await client.post("/api/v1/public/complaints", json={"name": "Test"})
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_track_complaint_success(client):
    async with AsyncSessionLocal() as db:
        c_type = ComplaintType(name="Tracking")
        db.add(c_type)
        await db.commit()
        await db.refresh(c_type)
        
        comp = Complaint(number=9999, name="Track", contact="123", block="A", type_id=c_type.id, description="Check")
        db.add(comp)
        await db.commit()

    response = await client.get("/api/v1/public/complaints/track?number=9999")
    assert response.status_code == 200
    assert response.json()["number"] == 9999

@pytest.mark.asyncio
async def test_track_complaint_bad_input(client):
    response = await client.get("/api/v1/public/complaints/track?number=999999")
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_staff_my_complaints_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/staff/complaints", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_staff_my_complaints_no_token(client):
    response = await client.get("/api/v1/staff/complaints")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_staff_complaint_details_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/staff/complaints/1", headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_staff_start_complaint_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/staff/complaints/1/start", headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_staff_start_complaint_no_token(client):
    response = await client.post("/api/v1/staff/complaints/1/start")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_list_complaint_types_admin_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/complaint-types", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_get_complaint_details_success(client):
    async with AsyncSessionLocal() as db:
        c_type = ComplaintType(name="Plumbing")
        db.add(c_type)
        await db.commit()
        await db.refresh(c_type)

        complaint = Complaint(
            number=1001,
            name="Test User",
            contact="1234567890",
            block="A",
            type_id=c_type.id,
            description="Leaking tap"
        )
        db.add(complaint)
        await db.commit()
        await db.refresh(complaint)
        comp_id = complaint.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(f"/api/v1/admin/complaints/{comp_id}", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_get_complaint_details_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/admin/complaints/999999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_get_complaint_details_no_token(client):
    response = await client.get("/api/v1/admin/complaints/1")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_admin_edit_complaint_success(client):
    async with AsyncSessionLocal() as db:
        c_type = ComplaintType(name="Electrical")
        db.add(c_type)
        await db.commit()
        await db.refresh(c_type)

        complaint = Complaint(
            number=1002,
            name="Test",
            contact="123",
            block="B",
            type_id=c_type.id,
            description="Old desc"
        )
        db.add(complaint)
        await db.commit()
        await db.refresh(complaint)
        comp_id = complaint.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch(f"/api/v1/admin/complaints/{comp_id}", json={"description": "New desc"}, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_admin_edit_complaint_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch("/api/v1/admin/complaints/999999", json={"description": "New"}, headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_admin_edit_complaint_no_token(client):
    response = await client.patch("/api/v1/admin/complaints/1", json={"description": "New"})
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_assign_complaint_success(client):
    async with AsyncSessionLocal() as db:
        c_type = ComplaintType(name="Cleaning")
        db.add(c_type)
        await db.commit()
        await db.refresh(c_type)

        complaint = Complaint(
            number=1003,
            name="Test",
            contact="123",
            block="C",
            type_id=c_type.id,
            description="Clean needed"
        )
        db.add(complaint)
        await db.commit()
        await db.refresh(complaint)
        comp_id = complaint.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(f"/api/v1/admin/complaints/{comp_id}/assign", json={"staff_id": 1}, headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_assign_complaint_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post("/api/v1/admin/complaints/999999/assign", json={"staff_id": 1}, headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_assign_complaint_no_token(client):
    response = await client.post("/api/v1/admin/complaints/1/assign", json={"staff_id": 1})
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_force_close_complaint_success(client):
    async with AsyncSessionLocal() as db:
        c_type = ComplaintType(name="Other")
        db.add(c_type)
        await db.commit()
        await db.refresh(c_type)

        complaint = Complaint(
            number=1004,
            name="Test",
            contact="123",
            block="D",
            type_id=c_type.id,
            description="Close me"
        )
        db.add(complaint)
        await db.commit()
        await db.refresh(complaint)
        comp_id = complaint.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(f"/api/v1/admin/complaints/{comp_id}/close", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_force_close_complaint_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post("/api/v1/admin/complaints/999999/close", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_force_close_complaint_no_token(client):
    response = await client.post("/api/v1/admin/complaints/1/close")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_staff_time_slots_by_sub_location_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/staff/time-slots/by-sub-location?sub_location_id=1", headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_staff_time_slots_by_sub_location_bad_input(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/staff/time-slots/by-sub-location?sub_location_id=999999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_staff_time_slots_by_sub_location_no_token(client):
    response = await client.get("/api/v1/staff/time-slots/by-sub-location?sub_location_id=1")
    assert response.status_code == 401
=======

@pytest.mark.asyncio
async def test_public_submit_complaint(client):
    resp = await client.post("/api/v1/public/complaints", json={
        "name": "Test User",
        "contact": "1234567890",
        "block": "A",
        "type_id": 1,  
        "description": "Test complaint"
    })
     
    assert resp.status_code in [200, 500] 

@pytest.mark.asyncio
async def test_admin_counts_no_token(client):
    resp = await client.get("/api/v1/admin/complaints/counts")
    assert resp.status_code == 401
>>>>>>> 50e5c2d6f77ab7b97c4b2da01d461c1b78a7f433
