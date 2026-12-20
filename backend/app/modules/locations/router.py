from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role, get_current_user
from app.modules.locations import service, schemas

router = APIRouter(tags=["Locations & Time Slots"])

@router.post("/api/v1/admin/locations", response_model=schemas.LocationResponse)
async def create_location(
    data: schemas.LocationCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.create_location(db, data)

@router.get("/api/v1/admin/locations", response_model=schemas.PaginatedLocationsResponse)
async def list_locations(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: str = Query(None),
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.list_locations(db, page, page_size, search)

@router.get("/api/v1/admin/locations/{loc_id}", response_model=schemas.LocationDetailsResponse)
async def get_location_details(
    loc_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.get_location_details(db, loc_id)

@router.patch("/api/v1/admin/locations/{loc_id}", response_model=schemas.LocationResponse)
async def update_location(
    loc_id: int,
    data: schemas.LocationUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.update_location(db, loc_id, data)

@router.delete("/api/v1/admin/locations/{loc_id}")
async def delete_location(
    loc_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.delete_location(db, loc_id)

@router.patch("/api/v1/admin/locations/{loc_id}/status", response_model=schemas.LocationResponse)
async def update_location_status(
    loc_id: int,
    status_data: schemas.LocationStatusUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.update_location_status(db, loc_id, status_data.is_active)

@router.post("/api/v1/admin/sub-locations", response_model=schemas.SubLocationResponse, status_code=status.HTTP_201_CREATED)
async def create_sub_location(
    data: schemas.SubLocationCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.create_sub_location(db, data)

@router.get("/api/v1/admin/sub-locations", response_model=schemas.PaginatedSubLocationsResponse)
async def list_sub_locations(
    location_id: int = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.list_sub_locations(db, location_id, page, page_size)

@router.patch("/api/v1/admin/sub-locations/{sub_id}", response_model=schemas.SubLocationResponse)
async def update_sub_location(
    sub_id: int,
    data: schemas.SubLocationUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.update_sub_location(db, sub_id, data)

@router.delete("/api/v1/admin/sub-locations/{sub_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_sub_location(
    sub_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    await service.delete_sub_location(db, sub_id)

@router.post("/api/v1/admin/time-slots", response_model=schemas.TimeSlotResponse)
async def create_slot(
    data: schemas.TimeSlotCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.create_time_slot(db, data)

@router.get("/api/v1/admin/time-slots", response_model=List[schemas.TimeSlotResponse])
async def list_slots(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.list_time_slots(db)

@router.patch("/api/v1/admin/time-slots/{slot_id}", response_model=schemas.TimeSlotResponse)
async def update_slot(
    slot_id: int,
    data: schemas.TimeSlotUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.update_time_slot(db, slot_id, data)

@router.delete("/api/v1/admin/time-slots/{slot_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_slot(
    slot_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    await service.delete_time_slot(db, slot_id)

@router.get("/api/v1/staff/time-slots", response_model=List[schemas.TimeSlotResponse])
async def staff_list_time_slots(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    return await service.list_time_slots_for_staff(db)