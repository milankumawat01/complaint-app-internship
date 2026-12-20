import pytest
from app.core import database
from app.core.security import create_access_token, hash_password
from app.modules.auth.models import Admin

@pytest.mark.asyncio
async def test_list_admins_success(client):
    async with database.AsyncSessionLocal() as db:
        admin = Admin(
            email="admin_list@test.com",
            password_hash=hash_password("pass"),
            role="admin",
            is_active=True,
        )
        db.add(admin)
        await db.commit()

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)

@pytest.mark.asyncio
async def test_list_admins_no_token(client):
    response = await client.get("/api/v1/admin/")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_create_admin_bad_input(client):
    async with database.AsyncSessionLocal() as db:
        admin = Admin(
            email="admin_bad@test.com",
            password_hash=hash_password("pass"),
            role="super_admin",
            is_active=True,
        )
        db.add(admin)
        await db.commit()

    token = create_access_token({"sub": "1", "role": "super_admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post(
        "/api/v1/admin/",
        json={"email": "not-an-email", "password": "123"},
        headers=headers,
    )
    assert response.status_code == 422