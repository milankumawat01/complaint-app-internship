from sqlalchemy import String, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class TaskTemplate(Base):
    __tablename__ = "task_templates"
    name: Mapped[str] = mapped_column(String(100))
    area_type: Mapped[str] = mapped_column(String(50))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
