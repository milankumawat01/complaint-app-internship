from pydantic import BaseModel
from typing import Optional

class AIScoreRuleCreate(BaseModel):
    min_score: int
    max_score: int
    action: str

class AIScoreRuleUpdate(BaseModel):
    min_score: Optional[int] = None
    max_score: Optional[int] = None
    action: Optional[str] = None

class AIScoreRuleResponse(BaseModel):
    id: int
    min_score: int
    max_score: int
    action: str
    class Config:
        from_attributes = True
