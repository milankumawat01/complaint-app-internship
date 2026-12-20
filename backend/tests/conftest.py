import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.pool import NullPool
from app.main import app
import app.core.database as database
from app.core.database import Base
from app.core.config import settings

@pytest_asyncio.fixture(scope="function")
async def client():
    test_engine = create_async_engine(settings.DATABASE_URL, poolclass=NullPool)
    test_session = async_sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)

    original_engine = database.engine
    original_session = database.AsyncSessionLocal

    database.engine = test_engine
    database.AsyncSessionLocal = test_session

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        yield c

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

    await test_engine.dispose()
    database.engine = original_engine
    database.AsyncSessionLocal = original_session