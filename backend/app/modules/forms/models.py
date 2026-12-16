from sqlalchemy import String, JSON
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class Form(Base):
    __tablename__ = "forms"
    name: Mapped[str] = mapped_column(String(200))
    fields: Mapped[dict] = mapped_column(JSON)
