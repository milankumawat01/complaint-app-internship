from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class AIScoreRule(Base):
    __tablename__ = "ai_score_rules"
    min_score: Mapped[int] = mapped_column(Integer)
    max_score: Mapped[int] = mapped_column(Integer)
    action: Mapped[str] = mapped_column(String(50))
