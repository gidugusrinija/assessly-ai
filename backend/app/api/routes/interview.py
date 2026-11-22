from uuid import uuid4

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.schemas.interview import (
    InterviewConfig,
    AnswerRequest,
    InterviewResponse,
    InterviewDetailResponse,
    InterviewHistoryItem
)

from app.agents.interview_agent import (
    opening_graph,
    next_question_graph,
    evaluate_answer,
    generate_final_report
)

from app.core.session_store import sessions
from app.core.database import get_db
from app.services.interview_service import (
    save_completed_interview,
    get_interview_by_id,
    get_interview_history)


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
        "answer_evaluations": [],
        "final_report": {},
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

    # Evaluate the candidate's answer.
    evaluation_result = await evaluate_answer(state)

    state.update(evaluation_result)

    # Let the agent decide whether to continue or finish.
    result = await next_question_graph.ainvoke(state)

    # Generate final report when interview completes.
    if result["interview_completed"]:
        final_report = await generate_final_report(result)

        result["final_report"] = final_report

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
                evaluation_report={
                    "answer_evaluations": result.get("answer_evaluations", []),
                    "final_report": result.get("final_report", {})
                }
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
            evaluation_report={
                "answer_evaluations": state.get("answer_evaluations", []),
                "final_report": state.get("final_report", {})
            }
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


# -----------------------------------------
# Interview history
# -----------------------------------------

@router.get("/history", response_model=list[InterviewHistoryItem])
async def interview_history(
    limit: int = 20,
    db: Session = Depends(get_db)
):

    interviews = get_interview_history(db, limit=limit)

    history = []

    for interview in interviews:

        report = interview.evaluation_report or {}

        # Support both the new report structure and older records.
        final_report = report.get("final_report", {}) if isinstance(report, dict) else {}

        history.append(
            InterviewHistoryItem(
                id=str(interview.id),
                role=interview.role,
                experience=interview.experience,
                interview_type=interview.interview_type,
                duration=interview.duration,
                difficulty=interview.difficulty,
                mode=interview.mode,
                status=interview.status,
                created_at=(
                    interview.created_at.isoformat()
                    if interview.created_at
                    else None
                ),
                completed_at=(
                    interview.completed_at.isoformat()
                    if interview.completed_at
                    else None
                ),
                overall_score=final_report.get("overall_score"),
                recommendation=final_report.get("recommendation")
            )
        )

    return history


# -----------------------------------------
# Interview details
# -----------------------------------------

@router.get(
    "/{interview_id}",
    response_model=InterviewDetailResponse
)
async def interview_details(
    interview_id: str,
    db: Session = Depends(get_db)
):

    interview = get_interview_by_id(db, interview_id)

    if not interview:
        raise HTTPException(
            status_code=404,
            detail="Interview not found"
        )

    return InterviewDetailResponse(
        id=str(interview.id),
        role=interview.role,
        experience=interview.experience,
        interview_type=interview.interview_type,
        duration=interview.duration,
        difficulty=interview.difficulty,
        mode=interview.mode,
        job_description=interview.job_description,
        transcript=interview.transcript,
        evaluation_report=interview.evaluation_report,
        status=interview.status,
        created_at=(
            interview.created_at.isoformat()
            if interview.created_at
            else None
        ),
        completed_at=(
            interview.completed_at.isoformat()
            if interview.completed_at
            else None
        )
    )