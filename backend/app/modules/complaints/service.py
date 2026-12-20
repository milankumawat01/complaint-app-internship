import random
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from app.modules.complaints.models import Complaint, ComplaintType
from app.modules.complaints.schemas import ComplaintCreate, ComplaintTypeCreate, ComplaintUpdate, ComplaintAssign
from app.modules.staff.models import Staff
from app.modules.locations.models import SubLocation
from app.core.pagination import paginate
from app.core.security import hash_password, verify_password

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

async def delete_complaint_type(db: AsyncSession, type_id: int):
    result = await db.execute(select(ComplaintType).where(ComplaintType.id == type_id))
    c_type = result.scalar_one_or_none()
    if not c_type:
        raise HTTPException(status_code=404, detail="Complaint type not found")
    await db.delete(c_type)
    await db.commit()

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
        description=data.description,
    )
    db.add(new_complaint)
    await db.commit()
    await db.refresh(new_complaint)
    return new_complaint

async def list_complaints(db: AsyncSession, status: str = None, page: int = 1, page_size: int = 10, search: str = None):
    query = select(Complaint)
    if status:
        query = query.where(Complaint.status == status)
    return await paginate(
        db=db,
        model=Complaint,
        page=page,
        page_size=page_size,
        search=search,
        search_fields=["name", "contact"],
    )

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
        "CANCELLED": cancelled.scalar(),
    }

async def get_complaint_details(db: AsyncSession, complaint_id: int):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    staff_name = None
    if complaint.staff_id:
        staff_result = await db.execute(select(Staff).where(Staff.id == complaint.staff_id))
        staff = staff_result.scalar_one_or_none()
        if staff:
            staff_name = staff.name
    return {
        "id": complaint.id,
        "number": complaint.number,
        "name": complaint.name,
        "status": complaint.status,
        "description": complaint.description,
        "staff_id": complaint.staff_id,
        "rating": complaint.rating,
        "staff_name": staff_name,
        "completion_otp": complaint.otp_hash if complaint.status == "COMPLETED" else None,
    }

async def update_complaint(db: AsyncSession, complaint_id: int, data: ComplaintUpdate):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(complaint, key, value)
    await db.commit()
    await db.refresh(complaint)
    return complaint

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

async def force_close_complaint(db: AsyncSession, complaint_id: int):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    complaint.status = "COMPLETED"
    await db.commit()
    await db.refresh(complaint)
    return complaint

async def list_staff_time_slots_by_sub_location(db: AsyncSession, sub_location_id: int):
    result = await db.execute(select(SubLocation).where(SubLocation.id == sub_location_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Sub-location not found")
    return {"message": "Slots fetched successfully", "sub_location_id": sub_location_id, "slots": []}

async def track_complaint(db: AsyncSession, number: int):
    result = await db.execute(select(Complaint).where(Complaint.number == number))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return {
        "number": complaint.number,
        "status": complaint.status,
        "description": complaint.description,
        "completion_otp": complaint.otp_hash if complaint.status == "COMPLETED" else None,
    }

async def list_staff_complaints(db: AsyncSession, staff_id: int):
    result = await db.execute(select(Complaint).where(Complaint.staff_id == staff_id))
    return result.scalars().all()

async def get_staff_complaint_details(db: AsyncSession, complaint_id: int, staff_id: int):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint or complaint.staff_id != staff_id:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint

async def start_complaint(db: AsyncSession, complaint_id: int, staff_id: int):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint or complaint.staff_id != staff_id:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if complaint.status != "ASSIGNED":
        raise HTTPException(status_code=409, detail="Complaint must be assigned first")
    complaint.status = "IN_PROGRESS"
    complaint.otp_hash = hash_password(str(random.randint(100000, 999999)))
    complaint.started_at = datetime.utcnow()
    await db.commit()
    await db.refresh(complaint)
    return complaint

async def complete_complaint(db: AsyncSession, complaint_id: int, otp: str, staff_id: int):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint or complaint.staff_id != staff_id:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if not complaint.otp_hash or not verify_password(otp, complaint.otp_hash):
        raise HTTPException(status_code=400, detail="Invalid OTP")
    complaint.status = "COMPLETED"
    complaint.completed_at = datetime.utcnow()
    await db.commit()
    await db.refresh(complaint)
    return complaint

async def resident_submit_complaint(db: AsyncSession, data: ComplaintCreate, resident_id: int):
    return await create_complaint(db, data)

async def get_my_complaints(db: AsyncSession, resident_id: int, page: int = 1, page_size: int = 10):
    query = select(Complaint).where(Complaint.name == f"Resident_{resident_id}")
    return await paginate(db=db, model=Complaint, page=page, page_size=page_size)

async def get_my_complaint_details(db: AsyncSession, complaint_id: int):
    return await get_complaint_details(db, complaint_id)

async def rate_complaint(db: AsyncSession, complaint_id: int, rating: int):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    complaint.rating = rating
    await db.commit()
    await db.refresh(complaint)
    return complaint