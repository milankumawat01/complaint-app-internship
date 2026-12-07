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