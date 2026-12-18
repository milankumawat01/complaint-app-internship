from pydantic import BaseModel
from typing import Optional

class SettingsUpdate(BaseModel):
    gps_mandatory: Optional[bool] = None
    complaint_number_start: Optional[int] = None
    shift_start: Optional[str] = None
    shift_end: Optional[str] = None
    auto_accept_requests: Optional[bool] = None

class SettingsResponse(BaseModel):
    id: int
    gps_mandatory: bool
    complaint_number_start: int
    shift_start: str
    shift_end: str
    auto_accept_requests: bool
    class Config:
        from_attributes = True