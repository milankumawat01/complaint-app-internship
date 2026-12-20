from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from app.core.database import get_db
from app.core.security import require_role, get_current_user
from app.modules.staff import service, schemas

router = APIRouter(tags=["Staff"])

@router.get("/api/v1/admin/staff")
async def list_staff(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: str = Query(None),
    profession_id: Optional[int] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.list_staff(db, page, page_size, search, profession_id, status_filter)

@router.get("/api/v1/admin/staff/{staff_id}")
async def get_staff_details(
    staff_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.get_staff_details(db, staff_id)

@router.post("/api/v1/admin/staff", status_code=status.HTTP_201_CREATED)
async def create_staff(
    data: schemas.StaffCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.create_staff(db, data)

@router.patch("/api/v1/admin/staff/{staff_id}")
async def update_staff(
    staff_id: int,
    data: schemas.StaffUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.update_staff(db, staff_id, data)

@router.delete("/api/v1/admin/staff/{staff_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_staff(
    staff_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    await service.delete_staff(db, staff_id)

@router.patch("/api/v1/admin/staff/{staff_id}/status")
async def update_staff_status(
    staff_id: int,
    status_value: str = Query(..., alias="status"),
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.update_staff_status(db, staff_id, status_value)

@router.get("/api/v1/admin/staff/{staff_id}/complaints")
async def get_staff_complaints(
    staff_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.get_staff_complaints(db, staff_id, page, page_size, status_filter)

@router.get("/api/v1/staff/me")
async def get_my_profile(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    return await service.get_staff_details(db, int(user["id"]))

@router.patch("/api/v1/staff/me")
async def update_my_profile(
    data: schemas.StaffUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    return await service.update_staff(db, int(user["id"]), data)