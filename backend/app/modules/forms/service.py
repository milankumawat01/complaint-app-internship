from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.forms.models import Form
from app.modules.forms.schemas import FormCreate, FormUpdate

async def list_forms(db: AsyncSession):
    result = await db.execute(select(Form))
    return result.scalars().all()

async def create_form(db: AsyncSession, data: FormCreate):
    new_form = Form(**data.model_dump())
    db.add(new_form)
    await db.commit()
    await db.refresh(new_form)
    return new_form

async def get_form_details(db: AsyncSession, form_id: int):
    result = await db.execute(select(Form).where(Form.id == form_id))
    form = result.scalar_one_or_none()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    return form

async def update_form(db: AsyncSession, form_id: int, data: FormUpdate):
    form = await get_form_details(db, form_id)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(form, key, value)
    await db.commit()
    await db.refresh(form)
    return form

async def delete_form(db: AsyncSession, form_id: int):
    form = await get_form_details(db, form_id)
    await db.delete(form)
    await db.commit()
    return {"message": "Form deleted"}
from app.modules.forms.models import FormResponse, ContactMessage

async def submit_form_response(db: AsyncSession, data):
    new_resp = FormResponse(**data.model_dump())
    db.add(new_resp)
    await db.commit()
    await db.refresh(new_resp)
    return new_resp

async def create_contact_message(db: AsyncSession, data):
    new_msg = ContactMessage(**data.model_dump())
    db.add(new_msg)
    await db.commit()
    await db.refresh(new_msg)
    return new_msg