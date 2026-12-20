import pytest
from app.core.security import create_access_token
from app.core import database
from app.modules.locations.models import Location, TimeSlot, SubLocation

@pytest.mark.asyncio
async def test_create_location_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/locations", json={
        "name": "Tower A", "lat": 26.9124, "long": 75.7873
    }, headers=headers)
    assert response.status_code == 200
    assert response.json()["name"] == "Tower A"

@pytest.mark.asyncio
async def test_create_location_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/locations", json={
        "name": "Tower B", "lat": -100.0, "long": 75.7873
    }, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_create_location_no_token(client):
    response = await client.post("/api/v1/admin/locations", json={
        "name": "Tower C", "lat": 26.9124, "long": 75.7873
    })
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_list_locations_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/locations?page=1&page_size=5", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data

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
    async with database.AsyncSessionLocal() as db:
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
async def test_update_location_success(client):
    async with database.AsyncSessionLocal() as db:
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
async def test_delete_location_success(client):
    async with database.AsyncSessionLocal() as db:
        loc = Location(name="DeleteMe", lat=26.0, long=75.0)
        db.add(loc)
        await db.commit()
        await db.refresh(loc)
        loc_id = loc.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete(f"/api/v1/admin/locations/{loc_id}", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_delete_location_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete("/api/v1/admin/locations/9999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_delete_location_no_token(client):
    response = await client.delete("/api/v1/admin/locations/1")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_delete_location_in_use(client):
    async with database.AsyncSessionLocal() as db:
        loc = Location(name="InUse", lat=26.0, long=75.0)
        db.add(loc)
        await db.commit()
        await db.refresh(loc)
        loc_id = loc.id
        sub = SubLocation(location_id=loc_id, name="Sub", floor="1", block="A", area_type="Wash")
        db.add(sub)
        await db.commit()

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete(f"/api/v1/admin/locations/{loc_id}", headers=headers)
    assert response.status_code == 409

@pytest.mark.asyncio
async def test_create_time_slot_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/time-slots", json={
        "label": "Morning", "start_time": "08:00", "end_time": "10:00"
    }, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_create_time_slot_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/time-slots", json={"label": "Bad"}, headers=headers)
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_create_time_slot_no_token(client):
    response = await client.post("/api/v1/admin/time-slots", json={
        "label": "Morning", "start_time": "08:00", "end_time": "10:00"
    })
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_list_time_slots_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/time-slots", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_update_time_slot_success(client):
    async with database.AsyncSessionLocal() as db:
        slot = TimeSlot(label="Old", start_time="08:00", end_time="09:00")
        db.add(slot)
        await db.commit()
        await db.refresh(slot)
        slot_id = slot.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch(f"/api/v1/admin/time-slots/{slot_id}", json={"label": "New"}, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_update_time_slot_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch("/api/v1/admin/time-slots/9999", json={"label": "New"}, headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_update_time_slot_no_token(client):
    response = await client.patch("/api/v1/admin/time-slots/1", json={"label": "New"})
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_delete_sub_location_success(client):
    async with database.AsyncSessionLocal() as db:
        loc = Location(name="L", lat=26.0, long=75.0)
        db.add(loc)
        await db.commit()
        sub = SubLocation(location_id=loc.id, name="S", floor="1", block="A", area_type="W")
        db.add(sub)
        await db.commit()
        sub_id = sub.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete(f"/api/v1/admin/sub-locations/{sub_id}", headers=headers)
    assert response.status_code in [200, 204]

@pytest.mark.asyncio
async def test_delete_sub_location_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete("/api/v1/admin/sub-locations/9999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_delete_sub_location_no_token(client):
    response = await client.delete("/api/v1/admin/sub-locations/1")
    assert response.status_code == 401