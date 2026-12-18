from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from datetime import datetime, timedelta
import random
from app.modules.auth.models import Admin, StaffOTP, ResidentOTP, Resident
from app.modules.auth.schemas import AdminLoginRequest, OTPSendRequest, OTPVerifyRequest
from app.core.security import verify_password, create_access_token, hash_password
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

async def send_otp(db: AsyncSession, data: OTPSendRequest, role: str):
    raw_otp = str(random.randint(100000, 999999))
    otp_hash = hash_password(raw_otp)
    expires_at = datetime.utcnow() + timedelta(minutes=5)

    model = StaffOTP if role == "staff" else ResidentOTP
    new_otp = model(mobile=data.mobile, otp_hash=otp_hash, expires_at=expires_at, attempts=0)
    db.add(new_otp)
    await db.commit()
    return {"message": "OTP sent successfully", "test_otp": raw_otp}

async def verify_otp(db: AsyncSession, data: OTPVerifyRequest):
    model = StaffOTP if data.role == "staff" else ResidentOTP
    result = await db.execute(select(model).where(model.mobile == data.mobile).order_by(model.id.desc()))
    otp_record = result.scalar_one_or_none()
    if not otp_record:
        raise HTTPException(status_code=400, detail="OTP not found")
    if otp_record.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="OTP expired")
    if otp_record.attempts >= 5:
        raise HTTPException(status_code=400, detail="Too many attempts")
    if not verify_password(data.otp, otp_record.otp_hash):
        otp_record.attempts += 1
        await db.commit()
        raise HTTPException(status_code=400, detail="Invalid OTP")

    if data.role == "resident":
        res = await db.execute(select(Resident).where(Resident.mobile == data.mobile))
        resident = res.scalar_one_or_none()
        if not resident:
            resident = Resident(mobile=data.mobile, name="Resident")
            db.add(resident)
            await db.commit()
            await db.refresh(resident)
        user_id = resident.id
    else:
        user_id = 0

    await db.delete(otp_record)
    await db.commit()
    token = create_access_token({"sub": str(user_id), "role": data.role})
    return {"access_token": token, "token_type": "bearer"}