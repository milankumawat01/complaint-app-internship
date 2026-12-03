from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.modules.auth.models import Admin
from app.modules.auth.schemas import AdminLoginRequest
from app.core.security import verify_password, create_access_token

async def authenticate_admin(db: AsyncSession, login_data: AdminLoginRequest) -> str:
    
    result = await db.execute(select(Admin).where(Admin.email == login_data.email))
    admin = result.scalar_one_or_none()

    
    if not admin or not verify_password(login_data.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    
    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin account is inactive"
        )

    
    token = create_access_token({"sub": str(admin.id), "role": admin.role})
    return token
