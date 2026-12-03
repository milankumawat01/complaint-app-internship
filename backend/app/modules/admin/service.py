from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.auth.models import Admin
from app.modules.admin.schemas import AdminCreate, AdminUpdate
from app.core.security import hash_password

async def create_admin(db: AsyncSession, data: AdminCreate):

    result = await db.execute(select(Admin).where(Admin.email == data.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already exists")
    
    new_admin = Admin(
        email=data.email, 
        password_hash=hash_password(data.password), 
        role=data.role
    )
    db.add(new_admin)
    await db.commit()
    await db.refresh(new_admin)
    return new_admin

async def get_admins(db: AsyncSession):
    result = await db.execute(select(Admin))
    return result.scalars().all()

async def update_admin(db: AsyncSession, admin_id: int, data: AdminUpdate):
    result = await db.execute(select(Admin).where(Admin.id == admin_id))
    admin = result.scalar_one_or_none()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    if data.email is not None:
        admin.email = data.email
    if data.is_active is not None:
        admin.is_active = data.is_active
        
    await db.commit()
    await db.refresh(admin)
    return admin

async def reset_admin_password(db: AsyncSession, admin_id: int, new_password: str):
    result = await db.execute(select(Admin).where(Admin.id == admin_id))
    admin = result.scalar_one_or_none()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    admin.password_hash = hash_password(new_password)
    await db.commit()
    return {"message": "Password reset successfully"}
