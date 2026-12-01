from pydantic import BaseModel, EmailStr
from typing import Optional

class AdminCreate(BaseModel):
    email: EmailStr
    password: str
    role: str = "admin"

class AdminUpdate(BaseModel):
    email: Optional[EmailStr] = None
    is_active: Optional[bool] = None

class AdminResponse(BaseModel):
    id: int
    email: str
    role: str
    is_active: bool

    class Config:
        from_attributes = True 

class PasswordReset(BaseModel):
    new_password: str
