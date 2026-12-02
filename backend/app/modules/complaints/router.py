from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role
from app.modules.complaints import service, schemas

router = APIRouter(prefix="/api/v1", tags=["Complaints"])


@router.post("/public/complaints", response_model=schemas.ComplaintResponse)
async def public_submit_complaint(data: schemas.ComplaintCreate, db: AsyncSession = Depends(get_db)):
    return await service.create_complaint(db, data)

@router.get("/public/complaint-types", response_model=List[schemas.ComplaintTypeResponse])
async def public_list_complaint_types(db: AsyncSession = Depends(get_db)):
    return await service.get_all_complaint_types(db)


@router.post("/admin/complaint-types", response_model=schemas.ComplaintTypeResponse)
async def create_complaint_type(
    data: schemas.ComplaintTypeCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.create_complaint_type(db, data)

@router.get("/admin/complaints/counts")
async def complaint_counts(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.get_complaint_counts(db)
