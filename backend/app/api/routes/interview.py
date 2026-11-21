from uuid import uuid4

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.schemas.interview import (
    InterviewConfig,
    AnswerRequest,
    InterviewResponse
)

from app.agents.interview_agent import (
    opening_graph,
    next_question_graph
)

from app.core.session_store import sessions
from app.core.database import get_db
from app.services.interview_service import save_completed_interview


router = APIRouter(
    prefix="/interview",
    tags=["Interview"]
)


@router.post("/start", response_model=InterviewResponse)
async def start_interview(config: InterviewConfig):

    session_id = str(uuid4())

    initial_state = {
        "role": config.role,
        "experience": config.experience,
        "interview_type": config.interview_type,
        "duration": config.duration,
        "difficulty": config.difficulty,
        "job_description": config.job_description or "",
        "competencies": [],
        "interview_strategy": "",
        "max_questions": 0,
        "conversation_history": [],
        "current_question": "",
        "question_number": 0,
        "interview_completed": False
    }

    result = await opening_graph.ainvoke(initial_state)

    sessions[session_id] = {
        "state": result,
        "config": config.model_dump()
    }

    return InterviewResponse(
        session_id=session_id,
        status="started",
        question_number=result["question_number"],
        current_question=result["current_question"],
        interview_completed=False
    )


@router.post("/answer", response_model=InterviewResponse)
async def submit_answer(
    request: AnswerRequest,
    db: Session = Depends(get_db)
):

    session_id = request.session_id

    if session_id not in sessions:
        raise HTTPException(
            status_code=404,
            detail="Interview session not found"
        )

    session_data = sessions[session_id]

    state = session_data["state"]
    config = session_data["config"]

    # If interview already completed, don't accept another answer.
    if state["interview_completed"]:
        raise HTTPException(
            status_code=400,
            detail="Interview has already been completed"
        )

    # Add candidate answer exactly once.
    state["conversation_history"].append({
        "role": "candidate",
        "content": request.answer
    })

    # Let the agent decide whether to continue or finish.
    result = await next_question_graph.ainvoke(state)

    # Store updated state before attempting DB persistence.
    sessions[session_id] = {
        "state": result,
        "config": config
    }

    if result["interview_completed"]:

        try:
            saved_interview = save_completed_interview(
                db=db,
                config=config,
                transcript=result["conversation_history"],
                evaluation_report=None
            )

            # Only delete the session after successful DB save.
            sessions.pop(session_id, None)

            print(
                f"Interview saved successfully: "
                f"{saved_interview.id}"
            )

        except Exception as exc:

            # Session is intentionally retained so we can retry saving.
            raise HTTPException(
                status_code=500,
                detail=(
                    "Interview completed, but saving failed. "
                    "Please retry saving the interview."
                )
            ) from exc

    return InterviewResponse(
        session_id=session_id,
        status=(
            "completed"
            if result["interview_completed"]
            else "in_progress"
        ),
        question_number=result["question_number"],
        current_question=result["current_question"],
        interview_completed=result["interview_completed"]
    )

@router.post("/save/{session_id}", response_model=InterviewResponse)
async def retry_save_interview(
    session_id: str,
    db: Session = Depends(get_db)
):

    if session_id not in sessions:
        raise HTTPException(
            status_code=404,
            detail="Interview session not found"
        )

    session_data = sessions[session_id]
    state = session_data["state"]
    config = session_data["config"]

    if not state["interview_completed"]:
        raise HTTPException(
            status_code=400,
            detail="Interview is not completed yet"
        )

    try:
        saved_interview = save_completed_interview(
            db=db,
            config=config,
            transcript=state["conversation_history"],
            evaluation_report=None
        )

        sessions.pop(session_id, None)

        return InterviewResponse(
            session_id=session_id,
            status="completed",
            question_number=state["question_number"],
            current_question="",
            interview_completed=True
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Failed to save interview. Please try again."
        ) from exc