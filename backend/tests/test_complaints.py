import pytest
from app.core.security import create_access_token
from app.core.database import AsyncSessionLocal
from app.modules.complaints.models import Complaint, ComplaintType

@pytest.mark.asyncio
async def test_public_submit_complaint_success(client):
    async with AsyncSessionLocal() as db:
        c_type = ComplaintType(name="General")
        db.add(c_type)
        await db.commit()
        type_id = c_type.id
    response = await client.post("/api/v1/public/complaints", json={"name": "Test", "contact": "123", "block": "A", "type_id": type_id, "description": "Issue"})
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
    async with AsyncSessionLocal() as db:
        c_type = ComplaintType(name="Resident")
        db.add(c_type)
        await db.commit()
        type_id = c_type.id
    token = create_access_token({"sub": "3", "role": "resident"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/resident/complaints", json={"name": "Res", "contact": "123", "block": "A", "type_id": type_id, "description": "Fix"}, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_resident_submit_complaint_bad_input(client):
    token = create_access_token({"sub": "3", "role": "resident"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/resident/complaints", json={"name": "Res"}, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_resident_submit_complaint_no_token(client):
    response = await client.post("/api/v1/resident/complaints", json={"name": "Res", "contact": "123", "block": "A", "type_id": 1, "description": "Fix"})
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
