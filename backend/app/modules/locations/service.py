from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.locations.models import Location, SubLocation, TimeSlot
from app.modules.locations.schemas import (
    LocationCreate,
    LocationUpdate,
    SubLocationCreate,
    SubLocationUpdate,
    TimeSlotCreate,
    TimeSlotUpdate,
)
from app.core.pagination import paginate
from app.modules.task_assignments.models import TaskAssignment

async def create_location(db: AsyncSession, data: LocationCreate):
    new_loc = Location(**data.model_dump())
    db.add(new_loc)
    await db.commit()
    await db.refresh(new_loc)
    return new_loc

async def list_locations(db: AsyncSession, page: int = 1, page_size: int = 10, search: str = None):
    return await paginate(
        db=db,
        model=Location,
        page=page,
        page_size=page_size,
        search=search,
        search_fields=["name"],
    )

async def get_location_details(db: AsyncSession, loc_id: int):
    result = await db.execute(select(Location).where(Location.id == loc_id))
    loc = result.scalar_one_or_none()
    if not loc:
        raise HTTPException(status_code=404, detail="Location not found")
    return loc

async def update_location(db: AsyncSession, loc_id: int, data: LocationUpdate):
    loc = await get_location_details(db, loc_id)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(loc, key, value)
    await db.commit()
    await db.refresh(loc)
    return loc

async def update_location_status(db: AsyncSession, loc_id: int, is_active: bool):
    loc = await get_location_details(db, loc_id)
    loc.is_active = is_active
    await db.commit()
    await db.refresh(loc)
    return loc

async def delete_location(db: AsyncSession, loc_id: int):
    result = await db.execute(select(SubLocation).where(SubLocation.location_id == loc_id))
    if result.scalars().first():
        raise HTTPException(status_code=409, detail="Location has sub-locations, cannot delete")
    loc = await get_location_details(db, loc_id)
    await db.delete(loc)
    await db.commit()
    return {"message": "Location deleted"}

async def create_sub_location(db: AsyncSession, data: SubLocationCreate):
    await get_location_details(db, data.location_id)
    result = await db.execute(
        select(SubLocation).where(
            (SubLocation.location_id == data.location_id) &
            (SubLocation.name == data.name)
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Sub-location with this name already exists")
    new_sub = SubLocation(**data.model_dump())
    db.add(new_sub)
    await db.commit()
    await db.refresh(new_sub)
    return new_sub

async def list_sub_locations(db: AsyncSession, location_id: int = None, page: int = 1, page_size: int = 10):
    query = select(SubLocation)
    if location_id:
        query = query.where(SubLocation.location_id == location_id)
    return await paginate(db=db, model=SubLocation, page=page, page_size=page_size)

async def update_sub_location(db: AsyncSession, sub_id: int, data: SubLocationUpdate):
    result = await db.execute(select(SubLocation).where(SubLocation.id == sub_id))
    sub_loc = result.scalar_one_or_none()
    if not sub_loc:
        raise HTTPException(status_code=404, detail="Sub-location not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(sub_loc, key, value)
    await db.commit()
    await db.refresh(sub_loc)
    return sub_loc

async def delete_sub_location(db: AsyncSession, sub_id: int):
    result = await db.execute(select(SubLocation).where(SubLocation.id == sub_id))
    sub_loc = result.scalar_one_or_none()
    if not sub_loc:
        raise HTTPException(status_code=404, detail="Sub-location not found")
    await db.delete(sub_loc)
    await db.commit()
    return {"message": "Sub-location deleted"}

async def create_time_slot(db: AsyncSession, data: TimeSlotCreate):
    new_slot = TimeSlot(**data.model_dump())
    db.add(new_slot)
    await db.commit()
    await db.refresh(new_slot)
    return new_slot

async def list_time_slots(db: AsyncSession):
    result = await db.execute(select(TimeSlot))
    return result.scalars().all()

async def list_time_slots_for_staff(db: AsyncSession):
    result = await db.execute(select(TimeSlot))
    return result.scalars().all()

async def update_time_slot(db: AsyncSession, slot_id: int, data: TimeSlotUpdate):
    result = await db.execute(select(TimeSlot).where(TimeSlot.id == slot_id))
    slot = result.scalar_one_or_none()
    if not slot:
        raise HTTPException(status_code=404, detail="Time slot not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(slot, key, value)
    await db.commit()
    await db.refresh(slot)
    return slot

async def delete_time_slot(db: AsyncSession, slot_id: int):
    result = await db.execute(select(TimeSlot).where(TimeSlot.id == slot_id))
    slot = result.scalar_one_or_none()
    if not slot:
        raise HTTPException(status_code=404, detail="Time slot not found")
    check_used = await db.execute(select(TaskAssignment).where(TaskAssignment.slot_id == slot_id))
    if check_used.scalars().first():
        raise HTTPException(status_code=400, detail="Time slot is in use")
    await db.delete(slot)
    await db.commit()
    return {"message": "Time slot deleted"}