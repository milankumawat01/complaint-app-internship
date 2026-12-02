from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import require_role
from app.modules.locations import service, schemas

router = APIRouter(prefix="/api/v1/admin/time-slots", tags=["Time Slots"])

@router.post("/", response_model=schemas.TimeSlotResponse)
async def create_slot(
    data: schemas.TimeSlotCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.create_time_slot(db, data)

@router.delete("/{slot_id}")
async def delete_slot(
    slot_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.delete_time_slot(db, slot_id)
