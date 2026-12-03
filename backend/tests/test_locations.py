import pytest
<<<<<<< HEAD
from app.core.security import create_access_token
from app.core.database import AsyncSessionLocal
from app.modules.locations.models import Location, TimeSlot, SubLocation

@pytest.mark.asyncio
async def test_create_location_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post("/api/v1/admin/locations", json={
=======

@pytest.mark.asyncio
async def test_create_location_success(client, test_admin):
    login_resp = await client.post("/api/v1/auth/admin/login", json={"email": "admin@test.com", "password": "pass"})
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.post("/api/v1/admin/locations", json={
>>>>>>> 50e5c2d6f77ab7b97c4b2da01d461c1b78a7f433
        "name": "Tower A",
        "lat": 26.9124,
        "long": 75.7873
    }, headers=headers)
    
<<<<<<< HEAD
    assert response.status_code == 200
    assert response.json()["name"] == "Tower A"

@pytest.mark.asyncio
async def test_create_location_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post("/api/v1/admin/locations", json={
=======
    assert resp.status_code == 200
    assert resp.json()["name"] == "Tower A"

@pytest.mark.asyncio
async def test_create_location_bad_input(client, test_admin):
    login_resp = await client.post("/api/v1/auth/admin/login", json={"email": "admin@test.com", "password": "pass"})
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.post("/api/v1/admin/locations", json={
>>>>>>> 50e5c2d6f77ab7b97c4b2da01d461c1b78a7f433
        "name": "Tower B",
        "lat": -100.0,
        "long": 75.7873
    }, headers=headers)
    
<<<<<<< HEAD
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_create_location_no_token(client):
    response = await client.post("/api/v1/admin/locations", json={
=======
    assert resp.status_code == 422

@pytest.mark.asyncio
async def test_create_location_no_token(client):
    resp = await client.post("/api/v1/admin/locations", json={
>>>>>>> 50e5c2d6f77ab7b97c4b2da01d461c1b78a7f433
        "name": "Tower C",
        "lat": 26.9124,
        "long": 75.7873
    })
    
<<<<<<< HEAD
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_list_locations_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/admin/locations?page=1&page_size=5", headers=headers)
    assert response.status_code == 200
    assert "items" in response.json()
    assert "total" in response.json()

@pytest.mark.asyncio
async def test_list_locations_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/admin/locations?page=0", headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_list_locations_no_token(client):
    response = await client.get("/api/v1/admin/locations")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_location_details_success(client):
    async with AsyncSessionLocal() as db:
        loc = Location(name="Tower X", lat=26.0, long=75.0)
        db.add(loc)
        await db.commit()
        await db.refresh(loc)
        loc_id = loc.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(f"/api/v1/admin/locations/{loc_id}", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_location_details_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/admin/locations/999999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_location_details_no_token(client):
    response = await client.get("/api/v1/admin/locations/1")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_delete_time_slot_success(client):
    async with AsyncSessionLocal() as db:
        slot = TimeSlot(label="Test Slot", start_time="10:00", end_time="11:00")
        db.add(slot)
        await db.commit()
        await db.refresh(slot)
        slot_id = slot.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.delete(f"/api/v1/admin/time-slots/{slot_id}", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_delete_time_slot_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.delete("/api/v1/admin/time-slots/999999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_delete_time_slot_no_token(client):
    response = await client.delete("/api/v1/admin/time-slots/1")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_staff_time_slots_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/staff/time-slots", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)

@pytest.mark.asyncio
async def test_staff_time_slots_wrong_role(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get("/api/v1/staff/time-slots", headers=headers)
    assert response.status_code in [401, 403]

@pytest.mark.asyncio
async def test_staff_time_slots_no_token(client):
    response = await client.get("/api/v1/staff/time-slots")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_update_location_success(client):
    async with AsyncSessionLocal() as db:
        loc = Location(name="Old Tower", lat=26.0, long=75.0)
        db.add(loc)
        await db.commit()
        await db.refresh(loc)
        loc_id = loc.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch(f"/api/v1/admin/locations/{loc_id}", json={"name": "New Tower"}, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_update_location_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch("/api/v1/admin/locations/99999", json={"name": "New"}, headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_update_location_no_token(client):
    response = await client.patch("/api/v1/admin/locations/1", json={"name": "New"})
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_location_status_success(client):
    async with AsyncSessionLocal() as db:
        loc = Location(name="Tower Status", lat=26.0, long=75.0)
        db.add(loc)
        await db.commit()
        await db.refresh(loc)
        loc_id = loc.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch(f"/api/v1/admin/locations/{loc_id}/status", json={"is_active": False}, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_location_status_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch("/api/v1/admin/locations/99999/status", json={"is_active": True}, headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_location_status_no_token(client):
    response = await client.patch("/api/v1/admin/locations/1/status", json={"is_active": True})
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_delete_location_in_use(client):
    async with AsyncSessionLocal() as db:
        loc = Location(name="In Use", lat=26.0, long=75.0)
        db.add(loc)
        await db.commit()
        await db.refresh(loc)
        loc_id = loc.id
        
        sub = SubLocation(location_id=loc_id, name="Sub 1", floor="1", block="A", area_type="Washroom")
        db.add(sub)
        await db.commit()

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete(f"/api/v1/admin/locations/{loc_id}", headers=headers)
    assert response.status_code == 409

@pytest.mark.asyncio
async def test_list_sub_locations_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/sub-locations?page=1", headers=headers)
    assert response.status_code == 200
    assert "items" in response.json()
=======
    assert resp.status_code == 401
>>>>>>> 50e5c2d6f77ab7b97c4b2da01d461c1b78a7f433
