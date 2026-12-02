from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role, get_current_user
from app.modules.staff import service, schemas

router = APIRouter(tags=["Staff & Professions"])


@router.get("/api/v1/admin/professions", response_model=List[schemas.ProfessionResponse])
async def list_professions(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.get_professions(db)

@router.post("/api/v1/admin/professions", response_model=schemas.ProfessionResponse)
async def create_profession(data: schemas.ProfessionCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_profession(db, data)


@router.get("/api/v1/admin/staff")
async def list_staff(
    page: int = 1, page_size: int = 10, search: str = None, profession_id: int = None,
    db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))
):
    return await service.list_staff(db, page, page_size, search, profession_id)

@router.post("/api/v1/admin/staff", response_model=schemas.StaffResponse)
async def create_staff(data: schemas.StaffCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_staff(db, data)


@router.patch("/api/v1/staff/me")
async def update_my_profile(
    data: schemas.StaffUpdate, 
    db: AsyncSession = Depends(get_db), 
    user: dict = Depends(get_current_user)
):
    # Yahan user['id'] staff ID hoga
    return await service.update_staff(db, user['id'], data)
