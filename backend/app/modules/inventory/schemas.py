from pydantic import BaseModel
from typing import Optional

class UnitCreate(BaseModel):
    name: str
    short_name: str

class UnitUpdate(BaseModel):
    name: Optional[str] = None
    short_name: Optional[str] = None

class UnitResponse(BaseModel):
    id: int
    name: str
    short_name: str
    class Config:
        from_attributes = True
