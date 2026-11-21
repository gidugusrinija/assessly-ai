from pydantic import BaseModel, Field, field_validator


class InterviewConfig(BaseModel):
    role: str = Field(min_length=1)
    experience: str = Field(min_length=1)
    interview_type: str = Field(min_length=1)
    duration: str = Field(min_length=1)
    difficulty: str = Field(min_length=1)
    mode: str = Field(min_length=1)
    job_description: str = ""

    @field_validator(
        "role",
        "experience",
        "interview_type",
        "duration",
        "difficulty",
        "mode"
    )
    @classmethod
    def validate_required_strings(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value


class AnswerRequest(BaseModel):
    session_id: str = Field(min_length=1)
    answer: str = Field(min_length=1)

    @field_validator("session_id", "answer")
    @classmethod
    def validate_strings(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value


class InterviewResponse(BaseModel):
    session_id: str
    status: str
    question_number: int
    current_question: str
    interview_completed: bool = False