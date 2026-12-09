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

class ProductCreate(BaseModel):
    name: str
    unit_id: int
    description: Optional[str] = None
    min_stock: int = 0

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    unit_id: Optional[int] = None
    description: Optional[str] = None
    min_stock: Optional[int] = None

class ProductResponse(BaseModel):
    id: int
    name: str
    unit_id: int
    description: Optional[str]
    min_stock: int
    image: Optional[str]
    class Config:
        from_attributes = True
class PaginatedProductsResponse(BaseModel):
    items: List[ProductResponse]
    total: int
    page: int
    page_size: int
