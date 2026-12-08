from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import require_role
from app.modules.ai_score_rules import service, schemas

router = APIRouter(prefix="/api/v1/admin/ai-score-rules", tags=["AI Score Rules"])

@router.post("", response_model=schemas.AIScoreRuleResponse, status_code=status.HTTP_201_CREATED)
async def create_rule(data: schemas.AIScoreRuleCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_rule(db, data)

@router.patch("/{rule_id}", response_model=schemas.AIScoreRuleResponse)
async def update_rule(rule_id: int, data: schemas.AIScoreRuleUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_rule(db, rule_id, data)

@router.delete("/{rule_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_rule(rule_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    await service.delete_rule(db, rule_id)
