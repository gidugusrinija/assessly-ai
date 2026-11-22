const API_BASE_URL = "http://localhost:8000";

// Keep true during frontend integration testing.
// Change to false only when we're ready for real AI testing.
export const USE_MOCK_INTERVIEW = false;

export interface StartInterviewConfig {
  role: string;
  experience: string;
  interviewType: string;
  duration: string;
  difficulty: string;
  mode: string;
  jobDescription: string;
}

export interface InterviewResponse {
  session_id: string;
  status: string;
  question_number: number;
  current_question: string;
  interview_completed: boolean;
}

export interface InterviewHistoryItem {
  id: string;
  role: string;
  experience: string;
  interview_type: string;
  duration: number;
  difficulty: string;
  mode: string;
  status: string;
  created_at: string | null;
  completed_at: string | null;
  overall_score: number | null;
  recommendation: string | null;
}

export interface InterviewDetail {
  id: string;
  role: string;
  experience: string;
  interview_type: string;
  duration: number;
  difficulty: string;
  mode: string;
  job_description: string | null;
  transcript: Array<{
    role: string;
    content: string;
  }> | null;
  evaluation_report: EvaluationReport | null;
  status: string;
  created_at: string | null;
  completed_at: string | null;
}

export interface AnswerEvaluation {
  correctness: number;
  relevance: number;
  depth: number;
  communication: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
}

export interface SkillAssessment {
  skill: string;
  score: number;
  feedback: string;
}

export interface FinalInterviewReport {
  overall_score: number;
  recommendation: string;
  summary: string;
  skill_assessments: SkillAssessment[];
  strengths: string[];
  weaknesses: string[];
  communication_feedback: string;
  improvement_suggestions: string[];
}

export interface EvaluationReport {
  answer_evaluations: AnswerEvaluation[];
  final_report: FinalInterviewReport;
}

const mockSessions: Record<
  string,
  { questionNumber: number; maxQuestions: number }
> = {};

function getMaxQuestions(duration: string): number {
  if (duration.includes("15")) return 5;
  if (duration.includes("30")) return 8;
  if (duration.includes("45")) return 12;
  if (duration.includes("60")) return 15;

  return 8;
}

// Backend health check
export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json();
}

// Start interview
export async function startInterview(
  config: StartInterviewConfig
): Promise<InterviewResponse> {

  if (USE_MOCK_INTERVIEW) {
    const sessionId = `mock-session-${Date.now()}`;

    mockSessions[sessionId] = {
      questionNumber: 1,
      maxQuestions: getMaxQuestions(config.duration),
    };

    return {
      session_id: sessionId,
      status: "started",
      question_number: 1,
      current_question:
        "MOCK QUESTION 1 — Frontend/backend integration is working. Submit your answer to test the next question flow.",
      interview_completed: false,
    };
  }

  const response = await fetch(`${API_BASE_URL}/interview/start`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      role: config.role,
      experience: config.experience,
      interview_type: config.interviewType,
      duration: config.duration,
      difficulty: config.difficulty,
      mode: config.mode,
      job_description: config.jobDescription,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to start interview");
  }

  return response.json();
}

// Submit answer
export async function submitAnswer(
  sessionId: string,
  answer: string
): Promise<InterviewResponse> {

  if (USE_MOCK_INTERVIEW) {
    const session = mockSessions[sessionId];

    if (!session) {
      throw new Error("Mock interview session not found");
    }

    if (session.questionNumber >= session.maxQuestions) {
      return {
        session_id: sessionId,
        status: "completed",
        question_number: session.questionNumber,
        current_question: "",
        interview_completed: true,
      };
    }

    session.questionNumber += 1;

    return {
      session_id: sessionId,
      status: "in_progress",
      question_number: session.questionNumber,
      current_question:
        `MOCK QUESTION ${session.questionNumber} — ` +
        `Question flow test successful. Your previous answer was received.`,
      interview_completed: false,
    };
  }

  const response = await fetch(`${API_BASE_URL}/interview/answer`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      session_id: sessionId,
      answer,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to submit answer");
  }

  return response.json();
}

// Fetch interview history
export async function getInterviewHistory(): Promise<InterviewHistoryItem[]> {
  const response = await fetch(
    `${API_BASE_URL}/interview/history`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch interview history");
  }

  return response.json();
}


// Fetch interview details
export async function getInterviewDetails(
  interviewId: string
): Promise<InterviewDetail> {
  const response = await fetch(
    `${API_BASE_URL}/interview/${interviewId}`
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Interview not found");
    }

    throw new Error("Failed to fetch interview details");
  }

  return response.json();
}

