from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role
from app.modules.notifications import service, schemas

router = APIRouter(tags=["Notifications & Banners"])

@router.get("/api/v1/staff/notifications", response_model=List[schemas.NotificationResponse])
async def staff_notifications_inbox(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("staff"))):
    return await service.get_staff_notifications(db, int(user["id"]))

@router.post("/api/v1/staff/notifications/{notification_id}/read", response_model=schemas.NotificationResponse)
async def mark_notification_read(notification_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("staff"))):
    return await service.mark_notification_read(db, notification_id, int(user["id"]))

@router.get("/api/v1/admin/notification-templates", response_model=List[schemas.NotificationTemplateResponse])
async def list_notification_templates(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.list_notification_templates(db)

@router.post("/api/v1/admin/notification-templates", response_model=schemas.NotificationTemplateResponse, status_code=status.HTTP_201_CREATED)
async def create_notification_template(data: schemas.NotificationTemplateCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_notification_template(db, data)

@router.patch("/api/v1/admin/notification-templates/{template_id}", response_model=schemas.NotificationTemplateResponse)
async def update_notification_template(template_id: int, data: schemas.NotificationTemplateUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_notification_template(db, template_id, data)

@router.post("/api/v1/admin/notifications/send", response_model=schemas.NotificationResponse)
async def send_manual_notification(data: schemas.ManualNotificationCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.send_manual_notification(db, data)

@router.get("/api/v1/admin/notifications")
async def sent_notifications_log(page: int = Query(1, ge=1), page_size: int = Query(10, ge=1, le=100), db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.get_sent_notifications_log(db, page, page_size)

@router.post("/api/v1/admin/notifications/image")
async def notification_image(file_key: str, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_notification_image(db, file_key)

@router.get("/api/v1/admin/banners", response_model=List[schemas.BannerResponse])
async def list_banners(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.list_banners(db)

@router.post("/api/v1/admin/banners", response_model=schemas.BannerResponse, status_code=status.HTTP_201_CREATED)
async def create_banner(data: schemas.BannerCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_banner(db, data)

@router.patch("/api/v1/admin/banners/{banner_id}", response_model=schemas.BannerResponse)
async def update_banner(banner_id: int, data: schemas.BannerUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_banner(db, banner_id, data)

@router.delete("/api/v1/admin/banners/{banner_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_banner(banner_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    await service.delete_banner(db, banner_id)
@router.post("/api/v1/staff/devices", response_model=schemas.DeviceResponse)
async def register_device(data: schemas.DeviceCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("staff"))):
    return await service.register_device(db, data)