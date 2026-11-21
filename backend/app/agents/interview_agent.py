from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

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
You are Assessly AI, conducting a professional mock interview.

Candidate profile:
Role: {state['role']}
Experience: {state['experience']}
Interview type: {state['interview_type']}
Difficulty: {state['difficulty']}

Job description:
{state['job_description']}

Competencies:
{state['competencies']}

Interview strategy:
{state['interview_strategy']}

Questions asked so far:
{state['question_number']}

Maximum questions:
{state['max_questions']}

Conversation:
{conversation}

Your task:

1. Analyze the candidate's latest answer.
2. Determine whether a follow-up question would provide useful additional
   information about the competency being assessed.
3. Otherwise, move to a different competency.
4. Adapt the difficulty based on the candidate's answers.
5. Avoid repeating questions or competencies unnecessarily.
6. Ask exactly ONE question.
7. End the interview if no meaningful questions remain.

Return:
- interview_completed
- next_question

If the interview should end:
interview_completed = true
next_question = ""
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