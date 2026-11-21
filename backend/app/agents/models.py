from pydantic import BaseModel, Field


class InterviewPlan(BaseModel):
    competencies: list[str] = Field(
        description="Competencies that should be evaluated during this interview"
    )

    interview_strategy: str = Field(
        description="Internal strategy for conducting this interview"
    )


class InterviewDecision(BaseModel):
    next_question: str = Field(
        description="The next question to ask the candidate"
    )

    interview_completed: bool = Field(
        description="Whether the interview should end"
    )

    reasoning: str = Field(
        description="Internal reasoning behind the interview decision"
    )