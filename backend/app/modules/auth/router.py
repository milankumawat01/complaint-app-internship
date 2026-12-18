from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.modules.auth.schemas import AdminLoginRequest, TokenPair, OTPSendRequest, OTPVerifyRequest
from app.modules.auth.service import authenticate_admin, send_otp, verify_otp

router = APIRouter(prefix="/api/v1/auth", tags=["Auth"])

@router.post("/admin/login", response_model=TokenPair)
async def admin_login(login_data: AdminLoginRequest, db: AsyncSession = Depends(get_db)):
    return await authenticate_admin(db, login_data)

@router.post("/staff/otp/send")
async def staff_send_otp(data: OTPSendRequest, db: AsyncSession = Depends(get_db)):
    return await send_otp(db, data, "staff")

@router.post("/resident/otp/send")
async def resident_send_otp(data: OTPSendRequest, db: AsyncSession = Depends(get_db)):
    return await send_otp(db, data, "resident")

@router.post("/otp/verify")
async def otp_verify(data: OTPVerifyRequest, db: AsyncSession = Depends(get_db)):
    return await verify_otp(db, data)