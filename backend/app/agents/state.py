from typing import TypedDict


class InterviewState(TypedDict):
    role: str
    experience: str
    interview_type: str
    duration: str
    difficulty: str
    job_description: str

    competencies: list[str]
    interview_strategy: str
    max_questions: int

    conversation_history: list[dict]

    current_question: str
    question_number: int

    interview_completed: bool

    # Answer evaluations
    answer_evaluations: list[dict]
    final_report: dict