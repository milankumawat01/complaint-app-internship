from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.staff.models import Staff, Profession
from app.modules.staff.schemas import StaffCreate, StaffUpdate, ProfessionCreate
from app.core.pagination import paginate
from app.modules.complaints.models import Complaint

async def create_profession(db: AsyncSession, data: ProfessionCreate):
    result = await db.execute(select(Profession).where(Profession.name == data.name))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Profession already exists")
    new_prof = Profession(name=data.name)
    db.add(new_prof)
    await db.commit()
    await db.refresh(new_prof)
    return new_prof

async def get_professions(db: AsyncSession):
    result = await db.execute(select(Profession))
    return result.scalars().all()

async def create_staff(db: AsyncSession, data: StaffCreate):
    result = await db.execute(
        select(Staff).where((Staff.contact == data.contact) | (Staff.email == data.email))
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Contact or Email already exists")
    new_staff = Staff(**data.model_dump())
    db.add(new_staff)
    await db.commit()
    await db.refresh(new_staff)
    return new_staff

async def list_staff(
    db: AsyncSession,
    page: int,
    page_size: int,
    search: str = None,
    profession_id: int = None,
    status: str = None
):
    query = select(Staff)
    if profession_id:
        query = query.where(Staff.profession_id == profession_id)
    if status:
        query = query.where(Staff.status == status)
    return await paginate(
        db=db,
        model=Staff,
        page=page,
        page_size=page_size,
        search=search,
        search_fields=["name", "contact"]
    )

async def get_staff_details(db: AsyncSession, staff_id: int):
    result = await db.execute(select(Staff).where(Staff.id == staff_id))
    staff = result.scalar_one_or_none()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")
    return staff

async def update_staff(db: AsyncSession, staff_id: int, data: StaffUpdate):
    staff = await get_staff_details(db, staff_id)
    update_data = data.model_dump(exclude_unset=True)

    if "contact" in update_data or "email" in update_data:
        check = await db.execute(
            select(Staff).where(
                (Staff.contact == update_data.get("contact", staff.contact)) &
                (Staff.id != staff_id)
            )
        )
        if check.scalar_one_or_none():
            raise HTTPException(status_code=409, detail="Contact or Email already exists")

    for key, value in update_data.items():
        setattr(staff, key, value)
    await db.commit()
    await db.refresh(staff)
    return staff

async def delete_staff(db: AsyncSession, staff_id: int):
    staff = await get_staff_details(db, staff_id)
    await db.delete(staff)
    await db.commit()
    return {"message": "Staff deleted"}

async def update_staff_status(db: AsyncSession, staff_id: int, status: str):
    staff = await get_staff_details(db, staff_id)
    staff.status = status
    await db.commit()
    await db.refresh(staff)
    return staff

async def get_staff_complaints(
    db: AsyncSession,
    staff_id: int,
    page: int,
    page_size: int,
    status: str = None
):
    query = select(Complaint).where(Complaint.staff_id == staff_id)
    if status:
        query = query.where(Complaint.status == status)
    return await paginate(db=db, model=Complaint, page=page, page_size=page_size)