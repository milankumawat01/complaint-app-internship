from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import Column, Integer, String, JSON, DateTime, func
from app.core.database import Base

class Event(Base):
    _tablename_ = "events"
    id = Column(Integer, primary_key=True)
    who = Column(String)
    action = Column(String)
    entity = Column(String)
    entity_id = Column(Integer)
    data = Column(JSON)
    created_at = Column(DateTime, server_default=func.now())

async def log_event(db: AsyncSession, who: str, action: str, entity: str, entity_id: int, data: dict = {}):
    event = Event(who=who, action=action, entity=entity, entity_id=entity_id, data=data)
    db.add(event)
    await db.commit()
