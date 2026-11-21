import re
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.interview import Interview


def parse_duration(duration: str) -> int:
    """
    Extract duration in minutes from strings such as:
    '30 minutes', '30 min', '45 Minutes'.
    """
    match = re.search(r"\d+", str(duration))

    if not match:
        raise ValueError(f"Invalid interview duration: {duration}")

    return int(match.group())


def save_completed_interview(
    db: Session,
    config: dict,
    transcript: list,
    evaluation_report: dict | None = None
):
    interview = Interview(
        role=config["role"],
        experience=config["experience"],
        interview_type=config["interview_type"],
        duration=parse_duration(config["duration"]),
        difficulty=config["difficulty"],
        mode=config["mode"],
        job_description=config.get("job_description", ""),
        transcript=transcript,
        evaluation_report=evaluation_report,
        status="completed",
        completed_at=datetime.now(timezone.utc)
    )

    try:
        db.add(interview)
        db.commit()
        db.refresh(interview)

        return interview

    except Exception:
        db.rollback()
        raise


def get_interview_by_id(db: Session, interview_id):
    return (
        db.query(Interview)
        .filter(Interview.id == interview_id)
        .first()
    )


def get_interview_history(db: Session, limit: int = 20):
    return (
        db.query(Interview)
        .order_by(Interview.created_at.desc())
        .limit(limit)
        .all()
    )


def update_interview_evaluation(
    db: Session,
    interview_id,
    evaluation_report: dict
):
    interview = get_interview_by_id(db, interview_id)

    if not interview:
        return None

    try:
        interview.evaluation_report = evaluation_report
        db.commit()
        db.refresh(interview)

        return interview

    except Exception:
        db.rollback()
        raise