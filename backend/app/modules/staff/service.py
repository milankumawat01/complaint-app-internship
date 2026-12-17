from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.staff.models import Staff, Profession
from app.modules.staff.schemas import StaffCreate, StaffUpdate, ProfessionCreate
from backend.app.core.pagination import paginate_query


async def create_profession(db: AsyncSession, data: ProfessionCreate):
    result = await db.execute(select(Profession).where(Profession.name == data.name))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Profession already exists")
    new_prof = Profession(name=data.name)
    db.add(new_prof)
    await db.commit()
    await db.refresh(new_prof)
    return new_prof

async def get_professions(db: AsyncSession):
    result = await db.execute(select(Profession))
    return result.scalars().all()


async def create_staff(db: AsyncSession, data: StaffCreate):
    
    result = await db.execute(select(Staff).where((Staff.contact == data.contact) | (Staff.email == data.email)))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Contact or Email already exists")
    
    new_staff = Staff(**data.model_dump())
    db.add(new_staff)
    await db.commit()
    await db.refresh(new_staff)
    return new_staff

async def list_staff(db: AsyncSession, page: int, page_size: int, search: str, profession_id: int = None):
    query = select(Staff)
    if profession_id:
        query = query.where(Staff.profession_id == profession_id)
    
    return await paginate_query(
        db, Staff, page, page_size, search, ["name", "contact"]
    )

async def update_staff(db: AsyncSession, staff_id: int, data: StaffUpdate):
    result = await db.execute(select(Staff).where(Staff.id == staff_id))
    staff = result.scalar_one_or_none()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")
    
    if data.name: staff.name = data.name
    await db.commit()
    await db.refresh(staff)
    return staff
