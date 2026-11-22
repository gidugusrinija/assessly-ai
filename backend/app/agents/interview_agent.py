from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from pydantic import BaseModel, Field

from app.agents.state import InterviewState
from app.agents.models import InterviewPlan, InterviewDecision
from app.core.config import settings


llm = ChatOpenAI(
    model=settings.OPENAI_MODEL,
    api_key=settings.OPENAI_API_KEY,
    temperature=0.7
)


# -----------------------------------------
# Interview planning
# -----------------------------------------

def create_interview_plan(state: InterviewState):

    planner = llm.with_structured_output(InterviewPlan)

    prompt = f"""
You are an expert interview planner.

Create a strategic interview plan for the candidate.

Candidate profile:
Role: {state['role']}
Experience: {state['experience']}
Interview type: {state['interview_type']}
Duration: {state['duration']}
Difficulty: {state['difficulty']}

Job description:
{state['job_description'] or "Not provided"}

Create a list of relevant competencies to evaluate.

Requirements:
- Prioritize skills mentioned in the job description.
- Consider the candidate's experience level.
- Include practical problem-solving.
- Avoid overly broad competencies.
- Keep the plan appropriate for the interview duration.
- Competencies must be distinct from one another.

Create an internal interview strategy explaining how these
competencies should be explored.
"""

    plan = planner.invoke(prompt)

    duration = state["duration"].lower()

    if "15" in duration:
        max_questions = 5
    elif "30" in duration:
        max_questions = 8
    elif "45" in duration:
        max_questions = 12
    elif "60" in duration:
        max_questions = 15
    else:
        max_questions = 8

    return {
        "competencies": plan.competencies,
        "interview_strategy": plan.interview_strategy,
        "max_questions": max_questions
    }


# -----------------------------------------
# Generate opening question
# -----------------------------------------

def generate_opening_question(state: InterviewState):

    prompt = f"""
You are Assessly AI, conducting a professional interview.

Candidate profile:
Role: {state['role']}
Experience: {state['experience']}
Interview type: {state['interview_type']}
Difficulty: {state['difficulty']}

Job description:
{state['job_description'] or "Not provided"}

Interview competencies:
{state['competencies']}

Interview strategy:
{state['interview_strategy']}

Generate the opening question.

Requirements:
- Make it natural and conversational.
- Consider the candidate's experience.
- Don't ask multiple questions.
- Don't reveal the internal interview strategy.
- Avoid generic questions unless appropriate.

Return ONLY the interview question.
"""

    response = llm.invoke(prompt)

    question = response.content

    return {
        "current_question": question,
        "question_number": 1,
        "conversation_history": [
            {
                "role": "interviewer",
                "content": question
            }
        ],
        "interview_completed": False
    }

class AnswerEvaluation(BaseModel):
    correctness: int = Field(description="Score from 1 to 5")
    relevance: int = Field(description="Score from 1 to 5")
    depth: int = Field(description="Score from 1 to 5")
    communication: int = Field(description="Score from 1 to 5")
    feedback: str = Field(description="Brief internal evaluation of the answer")
    strengths: list[str]
    weaknesses: list[str]


class SkillAssessment(BaseModel):
    skill: str
    score: int = Field(description="Score from 1 to 5")
    feedback: str


class FinalInterviewReport(BaseModel):
    overall_score: float = Field(description="Overall score out of 5")
    recommendation: str = Field(
        description="Strong Hire, Hire, Lean Hire, Lean No Hire, or No Hire"
    )

    summary: str
    skill_assessments: list[SkillAssessment]

    strengths: list[str]
    weaknesses: list[str]

    communication_feedback: str
    improvement_suggestions: list[str]


# -----------------------------------------
# Evaluate candidate answer
# -----------------------------------------

async def evaluate_answer(state: InterviewState):

    history = state["conversation_history"]

    # Find the latest candidate answer
    candidate_answer = None
    question = None

    for i in range(len(history) - 1, -1, -1):

        if history[i]["role"] in ["candidate", "user"]:
            candidate_answer = history[i]["content"]

            # Find the question preceding this answer
            for j in range(i - 1, -1, -1):
                if history[j]["role"] == "interviewer":
                    question = history[j]["content"]
                    break

            break

    if not candidate_answer or not question:
        return {}

    evaluator = llm.with_structured_output(AnswerEvaluation)

    prompt = f"""
You are an expert technical interview evaluator.

Evaluate the candidate's answer objectively based on the question.

Candidate Role:
{state['role']}

Experience:
{state['experience']}

Job Description:
{state['job_description'] or "Not provided"}

Interview Competencies:
{state['competencies']}

Question:
{question}

Candidate Answer:
{candidate_answer}

Evaluate the answer using these criteria:

1. Correctness:
   Is the technical information accurate?

2. Relevance:
   Does the answer directly address the question?

3. Depth:
   Does the candidate demonstrate sufficient understanding,
   reasoning, and practical knowledge?

4. Communication:
   Is the answer clear, structured, and understandable?

Scoring:
1 = Very poor
2 = Below expectations
3 = Average
4 = Good
5 = Excellent

Be fair and consider the candidate's experience level.

Provide:
- Scores from 1 to 5 for each criterion
- Brief feedback
- Specific strengths
- Specific weaknesses

Do not penalize candidates for not mentioning details
that are not necessary to answer the question.
"""

    evaluation = evaluator.invoke(prompt)

    evaluation_record = {
        "question": question,
        "answer": candidate_answer,
        "correctness": evaluation.correctness,
        "relevance": evaluation.relevance,
        "depth": evaluation.depth,
        "communication": evaluation.communication,
        "feedback": evaluation.feedback,
        "strengths": evaluation.strengths,
        "weaknesses": evaluation.weaknesses
    }

    existing_evaluations = state.get("answer_evaluations", [])

    return {
        "answer_evaluations": existing_evaluations + [evaluation_record]
    }

# -----------------------------------------
# Generate final interview report
# -----------------------------------------

async def generate_final_report(state: InterviewState):

    evaluations = state.get("answer_evaluations", [])

    if not evaluations:
        return {}

    report_model = llm.with_structured_output(FinalInterviewReport)

    prompt = f"""
You are an expert technical interview evaluator.

Generate a comprehensive final interview report based on
the candidate's interview performance.

Candidate Profile:
Role: {state['role']}
Experience: {state['experience']}
Interview Type: {state['interview_type']}
Difficulty: {state['difficulty']}

Job Description:
{state['job_description'] or "Not provided"}

Interview Competencies:
{state['competencies']}

Answer Evaluations:
{evaluations}

Evaluate the candidate holistically.

Requirements:

1. Overall Score:
   Provide an overall score from 1 to 5.

2. Recommendation:
   Choose exactly one:
   Strong Hire
   Hire
   Lean Hire
   Lean No Hire
   No Hire

3. Summary:
   Provide a concise overall assessment of the candidate.

4. Skill Assessments:
   Evaluate relevant skills based on the JD and interview evidence.
   Provide a score from 1 to 5 and feedback for each skill.

5. Strengths:
   Identify the candidate's strongest areas based on actual answers.

6. Weaknesses:
   Identify knowledge gaps and areas where answers were weak,
   incomplete, or lacked depth.

7. Communication:
   Assess clarity, structure, and ability to explain concepts.

8. Improvement Suggestions:
   Provide actionable recommendations for improving interview
   and technical performance.

IMPORTANT:
- Base your assessment on the interview evidence.
- Do not invent skills or experience.
- Consider the candidate's experience level.
- Do not overly penalize a candidate for one weak answer.
- Ensure the recommendation is consistent with the scores.
- Be objective and professional.
"""

    report = await report_model.ainvoke(prompt)

    return report.model_dump()


# -----------------------------------------
# Analyze answer and decide next step
# -----------------------------------------

def generate_next_question(state: InterviewState):

    # If the candidate has answered the final question,
    # complete the interview without another LLM call.
    if state["question_number"] >= state["max_questions"]:
        return {
            "current_question": "",
            "interview_completed": True
        }

    decision_model = llm.with_structured_output(InterviewDecision)

    history = state["conversation_history"]

    conversation = "\n\n".join(
        f"{message['role'].upper()}: {message['content']}"
        for message in history
    )

    prompt = f"""
You are Assessly AI, You are conducting a realistic technical interview based on the candidate's
Job Description (JD), profile, and interview strategy.

Your goal is to assess the candidate across the important skills and
responsibilities mentioned in the JD.

INTERVIEW RULES:

1. JD COVERAGE:
   Treat the JD skills and responsibilities as your interview roadmap.
   Ensure that all important JD topics are covered during the interview.

2. RESPONSE-BASED FOLLOW-UPS:
   Analyze the candidate's latest answer.
   Ask a follow-up when the answer is vague, incomplete, interesting,
   technically incorrect, or deserves deeper exploration.

3. DEPTH:
   Explore implementation details, architecture, reasoning, trade-offs,
   challenges, debugging, and real-world experience where relevant.

4. TOPIC TRANSITION:
   Do not remain on the same topic indefinitely.
   Once a topic has been sufficiently explored, move to another
   relevant skill from the JD that has not yet been adequately assessed.

5. ADAPTIVE DIFFICULTY:
   Adjust question difficulty based on the candidate's responses.
   Strong answers should lead to deeper or more advanced questions.
   Weak answers should lead to simpler clarifying or foundational questions.

6. RELEVANCE:
   Follow-ups must relate to the candidate's latest answer.
   New questions must relate to the JD, candidate profile, or interview strategy.

7. COVERAGE BALANCE:
   Prioritize skills that have not yet been assessed.
   Avoid repeatedly testing the same skill while neglecting other
   important JD requirements.

8. NO REPETITION:
   Never repeat previously asked questions.

9. ASK ONE QUESTION:
   Generate exactly one question at a time.

10. NATURAL CONVERSATION:
    The interview should feel like a real interviewer having a conversation,
    not a checklist of disconnected questions.

Decide whether to:
- Ask a follow-up about the candidate's latest answer, OR
- Transition to an unassessed JD topic, OR
- Explore a previously assessed topic at a deeper level.

Return the interview completion decision and exactly one next question.
"""

    decision = decision_model.invoke(prompt)

    if decision.interview_completed or state["question_number"] >= state["max_questions"]:
        return {
            "current_question": "",
            "interview_completed": True
        }

    next_question = decision.next_question

    return {
        "current_question": next_question,
        "question_number": state["question_number"] + 1,
        "conversation_history": history + [
            {
                "role": "interviewer",
                "content": next_question
            }
        ],
        "interview_completed": False
    }


# -----------------------------------------
# Opening graph
# -----------------------------------------

opening_builder = StateGraph(InterviewState)

opening_builder.add_node(
    "create_interview_plan",
    create_interview_plan
)

opening_builder.add_node(
    "generate_opening_question",
    generate_opening_question
)

opening_builder.add_edge(
    START,
    "create_interview_plan"
)

opening_builder.add_edge(
    "create_interview_plan",
    "generate_opening_question"
)

opening_builder.add_edge(
    "generate_opening_question",
    END
)

opening_graph = opening_builder.compile()


# -----------------------------------------
# Interview turn graph
# -----------------------------------------

next_question_builder = StateGraph(InterviewState)

next_question_builder.add_node(
    "generate_next_question",
    generate_next_question
)

next_question_builder.add_edge(
    START,
    "generate_next_question"
)

next_question_builder.add_edge(
    "generate_next_question",
    END
)

next_question_graph = next_question_builder.compile()