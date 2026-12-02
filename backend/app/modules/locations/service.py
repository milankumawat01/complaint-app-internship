from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.locations.models import TimeSlot
from app.modules.locations.schemas import TimeSlotCreate

async def create_time_slot(db: AsyncSession, data: TimeSlotCreate):
    new_slot = TimeSlot(label=data.label, start_time=data.start_time, end_time=data.end_time)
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
