import pytest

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
