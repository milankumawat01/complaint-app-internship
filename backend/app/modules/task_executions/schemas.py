from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class TaskExecutionResponse(BaseModel):
    id: int
    assignment_id: int
    status: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    ai_score: Optional[int] = None
    class Config:
        from_attributes = True

class ImageUploadResponse(BaseModel):
    id: int
    execution_id: int
    type: str
    file_key: str
    lat: float
    long: float
    class Config:
        from_attributes = True

class TaskExecutionDashboardResponse(BaseModel):
    total: int
    completed: int
    in_review: int
    rejected: int
    average_score: float