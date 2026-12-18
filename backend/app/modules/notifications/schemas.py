from pydantic import BaseModel
from typing import Optional

class NotificationTemplateCreate(BaseModel):
    title: str
    body: str
    type: str

class NotificationTemplateUpdate(BaseModel):
    title: Optional[str] = None
    body: Optional[str] = None
    type: Optional[str] = None

class NotificationTemplateResponse(BaseModel):
    id: int
    title: str
    body: str
    type: str
    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: int
    staff_id: int
    title: str
    body: str
    is_read: bool
    image: Optional[str]
    class Config:
        from_attributes = True

class ManualNotificationCreate(BaseModel):
    staff_id: int
    title: str
    body: str
    image: Optional[str] = None

class BannerCreate(BaseModel):
    image: str
    active: bool = True
    title: Optional[str] = None

class BannerUpdate(BaseModel):
    image: Optional[str] = None
    active: Optional[bool] = None
    title: Optional[str] = None

class BannerResponse(BaseModel):
    id: int
    image: str
    active: bool
    title: Optional[str]
    class Config:
        from_attributes = True

class DeviceCreate(BaseModel):
    staff_id: int
    push_token: str

class DeviceResponse(BaseModel):
    id: int
    staff_id: int
    push_token: str
    class Config:
        from_attributes = True