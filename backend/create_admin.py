import asyncio
from app.core.database import AsyncSessionLocal
from app.modules.auth.models import Admin
from app.core.security import hash_password

async def main():
    async with AsyncSessionLocal() as db:
        a = Admin(email="admin@test.com", password_hash=hash_password("admin123"), role="super_admin", is_active=True)
        db.add(a)
        await db.commit()
        print("Admin created")

asyncio.run(main())