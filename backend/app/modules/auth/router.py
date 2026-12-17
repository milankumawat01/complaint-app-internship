from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.modules.auth.schemas import AdminLoginRequest, TokenPair
from app.modules.auth.service import authenticate_admin

router = APIRouter(prefix="/api/v1/auth", tags=["Auth"])

@router.post("/admin/login", response_model=TokenPair)
async def admin_login(login_data: AdminLoginRequest, db: AsyncSession = Depends(get_db)):
    return await authenticate_admin(db, login_data)