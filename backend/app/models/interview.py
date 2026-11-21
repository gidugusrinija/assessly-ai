from sqlalchemy import Column, String, Integer, Text, DateTime, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid

from app.core.database import Base


class Interview(Base):

    __tablename__ = "interviews"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    role = Column(String(255), nullable=False)
    experience = Column(String(100), nullable=False)

    interview_type = Column(String(100), nullable=False)
    duration = Column(Integer, nullable=False)
    difficulty = Column(String(50), nullable=False)
    mode = Column(String(50), nullable=False)

    job_description = Column(Text, nullable=True)

    transcript = Column(JSON, nullable=True)
    evaluation_report = Column(JSON, nullable=True)

    status = Column(
        String(50),
        default="completed",
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    completed_at = Column(
        DateTime(timezone=True),
        nullable=True
    )