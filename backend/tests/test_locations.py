import pytest

@pytest.mark.asyncio
async def test_create_location_success(client, test_admin_token):
    headers = {"Authorization": f"Bearer {test_admin_token}"}
    resp = await client.post("/api/v1/admin/locations/", json={
        "name": "Tower A", "lat": 26.9124, "long": 75.7873
    }, headers=headers)
    assert resp.status_code == 200

@pytest.mark.asyncio
async def test_create_location_bad_lat(client, test_admin_token):
    headers = {"Authorization": f"Bearer {test_admin_token}"}

    resp = await client.post("/api/v1/admin/locations/", json={
        "name": "Tower B", "lat": -100.0, "long": 75.7873
    }, headers=headers)
    assert resp.status_code == 422

@pytest.mark.asyncio
async def test_delete_location_no_token(client):
    resp = await client.delete("/api/v1/admin/locations/1")
    assert resp.status_code == 401
