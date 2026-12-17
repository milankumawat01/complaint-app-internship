from pydantic import BaseModel
from typing import Dict, Any

class AdminDashboardResponse(BaseModel):
    complaints: Dict[str, Any]
    tasks: Dict[str, Any]
    inventory: Dict[str, Any]

class TaskExecutionDashboardResponse(BaseModel):
    total: int
    completed: int
    in_review: int
    rejected: int
    average_score: float

class InventoryDashboardResponse(BaseModel):
    total_products: int
    total_stock: float
    low_stock_count: int
    pending_requests: int
