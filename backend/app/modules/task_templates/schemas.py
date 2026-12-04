from pydantic import BaseModel
from typing import Optional, List

class TaskTemplateCreate(BaseModel):
    name: str
    area_type: str

class TaskTemplateUpdate(BaseModel):
    name: Optional[str] = None
    area_type: Optional[str] = None

class TaskTemplateStatusUpdate(BaseModel):
    is_active: bool

class TaskTemplateResponse(BaseModel):
    id: int
    name: str
    area_type: str
    is_active: bool
    class Config:
        from_attributes = True

class PaginatedTaskTemplatesResponse(BaseModel):
    items: List[TaskTemplateResponse]
    total: int
    page: int
    page_size: int
