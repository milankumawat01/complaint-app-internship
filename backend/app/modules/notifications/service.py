from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.notifications.models import NotificationTemplate, Notification, Banner
from app.modules.notifications.schemas import NotificationTemplateCreate, NotificationTemplateUpdate, ManualNotificationCreate, BannerCreate, BannerUpdate
from app.core.pagination import paginate

async def list_notification_templates(db: AsyncSession):
    result = await db.execute(select(NotificationTemplate))
    return result.scalars().all()

async def create_notification_template(db: AsyncSession, data: NotificationTemplateCreate):
    new_t = NotificationTemplate(**data.model_dump())
    db.add(new_t)
    await db.commit()
    await db.refresh(new_t)
    return new_t

async def update_notification_template(db: AsyncSession, template_id: int, data: NotificationTemplateUpdate):
    result = await db.execute(select(NotificationTemplate).where(NotificationTemplate.id == template_id))
    t = result.scalar_one_or_none()
    if not t:
        raise HTTPException(status_code=404, detail="Template not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(t, key, value)
    await db.commit()
    await db.refresh(t)
    return t

async def get_staff_notifications(db: AsyncSession, staff_id: int):
    result = await db.execute(select(Notification).where(Notification.staff_id == staff_id))
    return result.scalars().all()

async def mark_notification_read(db: AsyncSession, notification_id: int, staff_id: int):
    result = await db.execute(select(Notification).where(Notification.id == notification_id, Notification.staff_id == staff_id))
    n = result.scalar_one_or_none()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    n.is_read = True
    await db.commit()
    await db.refresh(n)
    return n

async def send_manual_notification(db: AsyncSession, data: ManualNotificationCreate):
    new_n = Notification(**data.model_dump())
    db.add(new_n)
    await db.commit()
    await db.refresh(new_n)
    return new_n

async def get_sent_notifications_log(db: AsyncSession, page: int = 1, page_size: int = 10):
    return await paginate(db=db, model=Notification, page=page, page_size=page_size)

async def create_notification_image(db: AsyncSession, file_key: str):
    return {"image": file_key}

async def list_banners(db: AsyncSession):
    result = await db.execute(select(Banner))
    return result.scalars().all()

async def create_banner(db: AsyncSession, data: BannerCreate):
    new_b = Banner(**data.model_dump())
    db.add(new_b)
    await db.commit()
    await db.refresh(new_b)
    return new_b

async def update_banner(db: AsyncSession, banner_id: int, data: BannerUpdate):
    result = await db.execute(select(Banner).where(Banner.id == banner_id))
    b = result.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=404, detail="Banner not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(b, key, value)
    await db.commit()
    await db.refresh(b)
    return b

async def delete_banner(db: AsyncSession, banner_id: int):
    result = await db.execute(select(Banner).where(Banner.id == banner_id))
    b = result.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=404, detail="Banner not found")
    await db.delete(b)
    await db.commit()
    return {"message": "Banner deleted"}
