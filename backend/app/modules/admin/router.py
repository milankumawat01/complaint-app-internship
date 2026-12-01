from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.core.database import get_db
from app.core.security import require_role
from app.modules.admin import service, schemas

router = APIRouter(prefix="/api/v1/admin", tags=["Admin"])

@router.get("/profile")
async def get_profile(current_user: dict = Depends(require_role("admin"))):
    return {"message": "Profile fetched", "user": current_user}

@router.get("/", response_model=List[schemas.AdminResponse])
async def list_admins(
    db: AsyncSession = Depends(get_db), 
    current_user: dict = Depends(require_role("admin"))
):
    return await service.get_admins(db)

@router.post("/", response_model=schemas.AdminResponse)
async def create_admin(
    data: schemas.AdminCreate, 
    db: AsyncSession = Depends(get_db), 
    current_user: dict = Depends(require_role("super_admin"))
):
    return await service.create_admin(db, data)

@router.patch("/{admin_id}", response_model=schemas.AdminResponse)
async def update_admin(
    admin_id: int, 
    data: schemas.AdminUpdate, 
    db: AsyncSession = Depends(get_db), 
    current_user: dict = Depends(require_role("super_admin"))
):
    return await service.update_admin(db, admin_id, data)

@router.post("/{admin_id}/reset-password")
async def reset_password(
    admin_id: int, 
    data: schemas.PasswordReset, 
    db: AsyncSession = Depends(get_db), 
    current_user: dict = Depends(require_role("super_admin"))
):
    return await service.reset_admin_password(db, admin_id, data.new_password)
