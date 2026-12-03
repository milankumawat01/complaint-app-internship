from pydantic import BaseModel, EmailStr
from typing import Optional

class ProfessionCreate(BaseModel):
    name: str

class ProfessionResponse(BaseModel):
    id: int
    name: str
    class Config:
        from_attributes = True

class StaffCreate(BaseModel):
    name: str
    age: int
    contact: str
    email: EmailStr
    profession_id: int

class StaffUpdate(BaseModel):
    name: Optional[str] = None
    photo: Optional[str] = None 

class StaffResponse(BaseModel):
    id: int
    name: str
    age: int
    contact: str
    email: str
    profession_id: int
    status: str
    class Config:
        from_attributes = True
