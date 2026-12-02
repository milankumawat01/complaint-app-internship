from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.locations.models import Location, SubLocation, TimeSlot
from app.modules.locations.schemas import LocationCreate, SubLocationCreate, TimeSlotCreate

async def create_location(db: AsyncSession, data: LocationCreate):
    new_loc = Location(**data.model_dump())
    db.add(new_loc)
    await db.commit()
    await db.refresh(new_loc)
    return new_loc

async def get_location_details(db: AsyncSession, loc_id: int):
    result = await db.execute(select(Location).where(Location.id == loc_id))
    loc = result.scalar_one_or_none()
    if not loc:
        raise HTTPException(status_code=404, detail="Location not found")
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
        raise HTTPException(status_code=400, detail="Sub-location with this name already exists in this location")

    new_sub = SubLocation(**data.model_dump())
    db.add(new_sub)
    await db.commit()
    await db.refresh(new_sub)
    return new_sub

async def list_sub_locations(db: AsyncSession, location_id: int = None):
    query = select(SubLocation)
    if location_id:
        query = query.where(SubLocation.location_id == location_id)
    result = await db.execute(query)
    return result.scalars().all()

async def create_time_slot(db: AsyncSession, data: TimeSlotCreate):
    new_slot = TimeSlot(**data.model_dump())
    db.add(new_slot)
    await db.commit()
    await db.refresh(new_slot)
    return new_slot

async def delete_time_slot(db: AsyncSession, slot_id: int):
    result = await db.execute(select(TimeSlot).where(TimeSlot.id == slot_id))
    slot = result.scalar_one_or_none()
    if not slot:
        raise HTTPException(status_code=404, detail="Time slot not found")
    await db.delete(slot)
    await db.commit()
    return {"message": "Time slot deleted"}
