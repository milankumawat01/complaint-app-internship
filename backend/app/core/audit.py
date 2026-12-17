from sqlalchemy import String, JSON
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base
from sqlalchemy.ext.asyncio import AsyncSession

class Event(Base):
    __tablename__ = "events"
    who: Mapped[str] = mapped_column(String(255))
    action: Mapped[str] = mapped_column(String(255))
    entity: Mapped[str] = mapped_column(String(255))
    entity_id: Mapped[int] = mapped_column()
    data: Mapped[dict] = mapped_column(JSON, nullable=True)

async def log_event(db: AsyncSession, who: str, action: str, entity: str, entity_id: int, data: dict = {}):
    event = Event(who=who, action=action, entity=entity, entity_id=entity_id, data=data)
    db.add(event)
    await db.commit()