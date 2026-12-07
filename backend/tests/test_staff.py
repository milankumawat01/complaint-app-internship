import pytest
from app.core.security import create_access_token
from app.core.database import AsyncSessionLocal
from app.modules.staff.models import Staff

@pytest.mark.asyncio
async def test_staff_update_profile_success(client):
    async with AsyncSessionLocal() as db:
        staff = Staff(name="Test Staff", age=25, contact="123", email="t@t.com", profession_id=1)
        db.add(staff)
        await db.commit()
        await db.refresh(staff)
        staff_id = staff.id

    token = create_access_token({"sub": str(staff_id), "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch("/api/v1/staff/me", json={"name": "Updated"}, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_staff_update_profile_bad_input(client):
    token = create_access_token({"sub": "1", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch("/api/v1/staff/me", json={"name": 123}, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_staff_update_profile_no_token(client):
    response = await client.patch("/api/v1/staff/me", json={"name": "Hacker"})
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_get_staff_details_success(client):
    async with AsyncSessionLocal() as db:
        staff = Staff(name="Staff 2", age=30, contact="456", email="s@t.com", profession_id=1)
        db.add(staff)
        await db.commit()
        await db.refresh(staff)
        staff_id = staff.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(f"/api/v1/admin/staff/{staff_id}", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_get_staff_details_not_found(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/admin/staff/999999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_get_staff_details_no_token(client):
    response = await client.get("/api/v1/admin/staff/1")
    assert response.status_code == 401