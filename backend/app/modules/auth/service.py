from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.auth.models import Admin
from app.modules.auth.schemas import AdminLoginRequest
from app.core.security import verify_password, create_access_token
from app.core.config import settings

async def authenticate_admin(db: AsyncSession, login_data: AdminLoginRequest) -> dict:
    result = await db.execute(select(Admin).where(Admin.email == login_data.email))
    admin = result.scalar_one_or_none()
    if not admin or not verify_password(login_data.password, admin.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not admin.is_active:
        raise HTTPException(status_code=401, detail="Admin account is inactive")
    token = create_access_token({"sub": str(admin.id), "role": admin.role})
    return {
        "access_token": token,
        "refresh_token": "dummy_refresh_token",
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": {"id": admin.id, "email": admin.email, "role": admin.role}
    }