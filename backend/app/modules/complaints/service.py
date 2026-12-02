from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from app.modules.complaints.models import Complaint, ComplaintType
from app.modules.complaints.schemas import ComplaintCreate, ComplaintTypeCreate

async def create_complaint_type(db: AsyncSession, data: ComplaintTypeCreate):
    new_type = ComplaintType(name=data.name)
    db.add(new_type)
    await db.commit()
    await db.refresh(new_type)
    return new_type

async def get_all_complaint_types(db: AsyncSession):
    result = await db.execute(select(ComplaintType))
    return result.scalars().all()

async def create_complaint(db: AsyncSession, data: ComplaintCreate):
    
    result = await db.execute(select(func.max(Complaint.number)))
    max_num = result.scalar() or 1000
    new_num = max_num + 1

    new_complaint = Complaint(
        number=new_num,
        name=data.name,
        contact=data.contact,
        block=data.block,
        type_id=data.type_id,
        description=data.description
    )
    db.add(new_complaint)
    await db.commit()
    await db.refresh(new_complaint)
    return new_complaint

async def get_complaint_counts(db: AsyncSession):
    
    total = await db.execute(select(func.count(Complaint.id)))
    pending = await db.execute(select(func.count(Complaint.id)).where(Complaint.status == "PENDING"))
    return {"total": total.scalar(), "pending": pending.scalar()}
