from pydantic import BaseModel
from typing import Optional

class ComplaintTypeCreate(BaseModel):
    name: str

class ComplaintTypeResponse(BaseModel):
    id: int
    name: str
    class Config:
        from_attributes = True

class ComplaintCreate(BaseModel):
    name: str
    contact: str
    block: str
    type_id: int
    description: str

class ComplaintResponse(BaseModel):
    id: int
    number: int
    name: str
    status: str
    description: str
    class Config:
        from_attributes = True
