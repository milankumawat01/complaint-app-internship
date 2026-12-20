import pytest
from app.core.security import create_access_token
from app.core import database
from app.modules.auth.models import Admin
from app.core.security import hash_password

@pytest.mark.asyncio
async def test_login_success(client):
    async with database.AsyncSessionLocal() as db:
        admin = Admin(
            email="auth_admin@test.com",
            password_hash=hash_password("correctpass"),
            role="admin",
            is_active=True,
        )
        db.add(admin)
        await db.commit()

    response = await client.post("/api/v1/auth/admin/login", json={
        "email": "auth_admin@test.com", "password": "correctpass"
    })
    assert response.status_code == 200
    assert "access_token" in response.json()

@pytest.mark.asyncio
async def test_login_bad_input(client):
    response = await client.post("/api/v1/auth/admin/login", json={"email": "invalid"})
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_protected_route_no_token(client):
    response = await client.get("/api/v1/admin/profile")
    assert response.status_code == 401