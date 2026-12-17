from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.ai_score_rules.models import AIScoreRule
from app.modules.ai_score_rules.schemas import AIScoreRuleCreate, AIScoreRuleUpdate

async def create_rule(db: AsyncSession, data: AIScoreRuleCreate):
    new_rule = AIScoreRule(**data.model_dump())
    db.add(new_rule)
    await db.commit()
    await db.refresh(new_rule)
    return new_rule

async def update_rule(db: AsyncSession, rule_id: int, data: AIScoreRuleUpdate):
    result = await db.execute(select(AIScoreRule).where(AIScoreRule.id == rule_id))
    rule = result.scalar_one_or_none()
    if not rule:
        raise HTTPException(status_code=404, detail="AI score rule not found")
    
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(rule, key, value)
        
    await db.commit()
    await db.refresh(rule)
    return rule

async def delete_rule(db: AsyncSession, rule_id: int):
    result = await db.execute(select(AIScoreRule).where(AIScoreRule.id == rule_id))
    rule = result.scalar_one_or_none()
    if not rule:
        raise HTTPException(status_code=404, detail="AI score rule not found")
    
    await db.delete(rule)
    await db.commit()
    return {"message": "Rule deleted"}
