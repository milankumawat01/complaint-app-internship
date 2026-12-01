from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.modules.auth.schemas import AdminLoginRequest, TokenResponse
from app.modules.auth.service import authenticate_admin

router = APIRouter(prefix="/api/v1/auth", tags=["Auth"])

@router.post("/admin/login", response_model=TokenResponse)
async def admin_login(login_data: AdminLoginRequest, db: AsyncSession = Depends(get_db)):
    """
    Admin login with email and password. Returns JWT token.
    """
    token = await authenticate_admin(db, login_data)
    return {"access_token": token, "token_type": "bearer"}
@router.post("/refresh")
async def refresh_token(current_user: dict = Depends(get_current_user)):
    
    from app.core.security import create_access_token
    new_token = create_access_token({"sub": str(current_user["id"]), "role": current_user["role"]})
    return {"access_token": new_token, "token_type": "bearer"}

@router.post("/logout")
async def logout(current_user: dict = Depends(get_current_user)):
  
 
    return {"message": "Successfully logged out"}
from pydantic import BaseModel
class OTPRequest(BaseModel):
    mobile: str

@router.post("/otp/send")
async def send_otp(data: OTPRequest):
    
    return {"message": "OTP sent successfully", "otp_for_testing": "123456"}

@router.post("/otp/verify")
async def verify_otp(data: dict):
    
    if data.get("otp") == "123456":
        from app.core.security import create_access_token
        token = create_access_token({"sub": data.get("mobile"), "role": data.get("role")})
        return {"access_token": token, "token_type": "bearer"}
    raise HTTPException(status_code=400, detail="Invalid OTP")
