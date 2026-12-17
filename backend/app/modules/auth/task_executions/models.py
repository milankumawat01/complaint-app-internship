from sqlalchemy import String, ForeignKey, DateTime, Float, Integer
from sqlalchemy.orm import Mapped, mapped_column
from datetime import datetime
from app.core.database import Base

class TaskExecution(Base):
    __tablename__ = "task_executions"
    assignment_id: Mapped[int] = mapped_column(ForeignKey("task_assignments.id"))
    status: Mapped[str] = mapped_column(String(50), default="PENDING")
    started_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)
    completed_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)
    ai_score: Mapped[int] = mapped_column(Integer, nullable=True)
    ai_status: Mapped[str] = mapped_column(String(50), nullable=True)

class TaskImage(Base):
    __tablename__ = "task_images"
    execution_id: Mapped[int] = mapped_column(ForeignKey("task_executions.id"))
    type: Mapped[str] = mapped_column(String(20))
    file_key: Mapped[str] = mapped_column(String(255))
    lat: Mapped[float] = mapped_column(Float)
    long: Mapped[float] = mapped_column(Float)