import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.database import Base, engine, AsyncSessionLocal
<<<<<<< HEAD

@pytest_asyncio.fixture(scope="function")
async def client():
=======
from app.modules.auth.models import Admin
from app.core.security import hash_password

@pytest_asyncio.fixture(scope="function")
async def client():
    
>>>>>>> 50e5c2d6f77ab7b97c4b2da01d461c1b78a7f433
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c
        
<<<<<<< HEAD
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
=======
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest_asyncio.fixture(scope="function")
async def test_admin(client):
    async with AsyncSessionLocal() as db:
        admin = Admin(email="admin@test.com", password_hash=hash_password("pass"), role="admin")
        db.add(admin)
        await db.commit()
        await db.refresh(admin)
        return admin
>>>>>>> 50e5c2d6f77ab7b97c4b2da01d461c1b78a7f433
