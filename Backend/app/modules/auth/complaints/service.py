from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from app.modules.complaints.models import Complaint, ComplaintType
from app.modules.complaints.schemas import ComplaintCreate, ComplaintTypeCreate, ComplaintUpdate, ComplaintAssign
from app.modules.staff.models import Staff
from backend.app.core.pagination import paginate
from datetime import datetime

async def get_complaint_counts(db: AsyncSession):
    total = await db.execute(select(func.count(Complaint.id)))
    pending = await db.execute(select(func.count(Complaint.id)).where(Complaint.status == "PENDING"))
    assigned = await db.execute(select(func.count(Complaint.id)).where(Complaint.status == "ASSIGNED"))
    in_progress = await db.execute(select(func.count(Complaint.id)).where(Complaint.status == "IN_PROGRESS"))
    completed = await db.execute(select(func.count(Complaint.id)).where(Complaint.status == "COMPLETED"))
    cancelled = await db.execute(select(func.count(Complaint.id)).where(Complaint.status == "CANCELLED"))
    return {
        "total": total.scalar(),
        "PENDING": pending.scalar(),
        "ASSIGNED": assigned.scalar(),
        "IN_PROGRESS": in_progress.scalar(),
        "COMPLETED": completed.scalar(),
        "CANCELLED": cancelled.scalar()
    }

async def get_my_complaints(db: AsyncSession, resident_id: int, page: int = 1, page_size: int = 10):
    query = select(Complaint).where(Complaint.name == f"Resident_{resident_id}")
    return await paginate(db=db, model=Complaint, page=page, page_size=page_size)

async def create_complaint_type(db: AsyncSession, data: ComplaintTypeCreate):
    result = await db.execute(select(ComplaintType).where(ComplaintType.name == data.name))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Complaint type already exists")
    new_type = ComplaintType(name=data.name)
    db.add(new_type)
    await db.commit()
    await db.refresh(new_type)
    return new_type

async def update_complaint_type(db: AsyncSession, type_id: int, data: ComplaintTypeCreate):
    result = await db.execute(select(ComplaintType).where(ComplaintType.id == type_id))
    c_type = result.scalar_one_or_none()
    if not c_type:
        raise HTTPException(status_code=404, detail="Complaint type not found")
    
    c_type.name = data.name
    await db.commit()
    await db.refresh(c_type)
    return c_type

async def assign_complaint(db: AsyncSession, complaint_id: int, data: ComplaintAssign):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    if complaint.status == "IN_PROGRESS":
        raise HTTPException(status_code=409, detail="Complaint already in progress")
    
    staff_result = await db.execute(select(Staff).where(Staff.id == data.staff_id))
    staff = staff_result.scalar_one_or_none()
    if not staff or staff.status != "ACTIVE":
        raise HTTPException(status_code=400, detail="Staff not active or not found")

    complaint.staff_id = data.staff_id
    complaint.status = "ASSIGNED"
    await db.commit()
    await db.refresh(complaint)
    return complaint