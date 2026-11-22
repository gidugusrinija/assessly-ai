import { useEffect, useRef, useState } from "react";

import {
  ArrowRight,
  Brain,
  Clock,
  MessageSquare,
  PhoneOff,
  Video,
  VideoOff,
  Mic,
  CheckCircle,
  Loader2,
  Volume2
} from "lucide-react";

import type { InterviewConfig } from "./InterviewSetup";
import { submitAnswer } from "../services/api";
import VoiceAnswerRecorder from "../components/interview/VoiceAnswerRecorder";

interface InterviewRoomProps {
  config: InterviewConfig;
  sessionId: string;
  initialQuestion: string;
  initialQuestionNumber: number;
  onEnd: () => void;
}

function getMaxQuestions(duration: string): number {
  if (duration.includes("15")) return 5;
  if (duration.includes("30")) return 8;
  if (duration.includes("45")) return 12;
  if (duration.includes("60")) return 15;

  return 8;
}

export default function InterviewRoom({
  config,
  sessionId,
  initialQuestion,
  initialQuestionNumber,
  onEnd,
}: InterviewRoomProps) {
  const [currentQuestion, setCurrentQuestion] =
    useState(initialQuestion);

  const [questionNumber, setQuestionNumber] =
    useState(initialQuestionNumber);

  const [cameraEnabled, setCameraEnabled] =
    useState(false);

  const [elapsedSeconds, setElapsedSeconds] =
    useState(0);

  const [answer, setAnswer] = useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [answerCaptured, setAnswerCaptured] =
    useState(false);

  const [waitingForNextQuestion, setWaitingForNextQuestion] =
    useState(false);

  const [interviewCompleted, setInterviewCompleted] =
    useState(false);

  const [error, setError] =
    useState("");

  const submittingRef = useRef(false);

  const maxQuestions = getMaxQuestions(config.duration);

  const isVoiceMode = config.mode !== "Text";

  const [displayedQuestion, setDisplayedQuestion] = useState(
  isVoiceMode ? "" : initialQuestion
);

const [questionSpeaking, setQuestionSpeaking] = useState(false);
const [questionReady, setQuestionReady] = useState(!isVoiceMode);
const [speechReplayCount] = useState(0);


// QUESTION TEXT-TO-SPEECH

useEffect(() => {
  if (!isVoiceMode || interviewCompleted || !currentQuestion) {
    setDisplayedQuestion(currentQuestion);
    setQuestionSpeaking(false);
    setQuestionReady(true);
    setWaitingForNextQuestion(false);
    return;
  }

  if (!("speechSynthesis" in window)) {
    setDisplayedQuestion(currentQuestion);
    setQuestionReady(true);
    setQuestionSpeaking(false);
    setWaitingForNextQuestion(false);
    return;
  }

  window.speechSynthesis.cancel();

  setDisplayedQuestion("");
  setQuestionSpeaking(true);
  setQuestionReady(false);

  const utterance = new SpeechSynthesisUtterance(currentQuestion);

  utterance.lang = "en-US";
  utterance.rate = 0.9;

  utterance.onboundary = (event) => {
    if (event.name !== "word") return;

    const start = event.charIndex;
    const nextSpace = currentQuestion.indexOf(" ", start);
    const end = nextSpace === -1 ? currentQuestion.length : nextSpace;

    setDisplayedQuestion(currentQuestion.slice(0, end));
  };

  utterance.onend = () => {
    setDisplayedQuestion(currentQuestion);
    setQuestionSpeaking(false);
    setQuestionReady(true);
    setWaitingForNextQuestion(false);
  };

  utterance.onerror = () => {
    setDisplayedQuestion(currentQuestion);
    setQuestionSpeaking(false);
    setQuestionReady(true);
    setWaitingForNextQuestion(false);
  };

  window.speechSynthesis.speak(utterance);

  return () => {
    window.speechSynthesis.cancel();
  };
}, [
  currentQuestion,
  questionNumber,
  isVoiceMode,
  interviewCompleted,
  speechReplayCount,
]);

const endInterview = () => {
  window.speechSynthesis?.cancel();
  onEnd();
};
  // --------------------------------------------------
  // INTERVIEW TIMER
  // --------------------------------------------------

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  // --------------------------------------------------
  // NEXT QUESTION READING PERIOD
  // --------------------------------------------------

useEffect(() => {
  if (!waitingForNextQuestion || isVoiceMode) {
    return;
  }

  const timeout = window.setTimeout(() => {
    setWaitingForNextQuestion(false);
  }, 2500);

  return () => window.clearTimeout(timeout);
}, [waitingForNextQuestion, questionNumber, isVoiceMode]);

  // --------------------------------------------------
  // FORMAT TIMER
  // --------------------------------------------------

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // --------------------------------------------------
  // PROCESS ANSWER
  // --------------------------------------------------

  const processAnswer = async (transcript: string) => {
    if (submittingRef.current) {
      console.log("⚠️ Submission already in progress");
      return;
    }

    if (!transcript.trim()) {
      console.log("❌ Empty answer received");

      setError(
        "We couldn't recognize your answer. Please try again."
      );

      return;
    }

    submittingRef.current = true;

    const transitionStartedAt = Date.now();

    setSubmitting(true);
    setAnswerCaptured(isVoiceMode);
    setWaitingForNextQuestion(false);
    setError("");

    console.log("================================");
    console.log("🎤 ANSWER RECEIVED");
    console.log("Answer:", transcript);
    console.log("Session:", sessionId);
    console.log("Question:", questionNumber);
    console.log("================================");

    try {
      console.log("📤 Calling submitAnswer...");

      const response = await submitAnswer(
        sessionId,
        transcript.trim()
      );
      console.log("QUESTION TRANSITION DEBUG:", {
  previousQuestionNumber: questionNumber,
  responseQuestionNumber: response.question_number,
  previousQuestion: currentQuestion,
  nextQuestion: response.current_question,
  completed: response.interview_completed,
});


      console.log("✅ API RESPONSE RECEIVED");
      console.log(response);

      // --------------------------------------------------
      // ENSURE ANSWER CAPTURED UI IS VISIBLE
      // --------------------------------------------------

      const minimumTransitionTime = 1200;

      const elapsed =
        Date.now() - transitionStartedAt;

      const remainingTransitionTime =
        minimumTransitionTime - elapsed;

      if (remainingTransitionTime > 0) {
        await new Promise((resolve) =>
          window.setTimeout(
            resolve,
            remainingTransitionTime
          )
        );
      }

      // --------------------------------------------------
      // INTERVIEW FINISHED
      // --------------------------------------------------

      if (response.interview_completed) {
        console.log("🏁 Interview completed");

        setQuestionNumber(response.question_number);
        setInterviewCompleted(true);
        setCurrentQuestion("");

        setAnswerCaptured(false);
        setWaitingForNextQuestion(false);

        return;
      }

      // --------------------------------------------------
      // NEXT QUESTION
      // --------------------------------------------------

      console.log("➡️ Updating next question");

      setQuestionNumber(response.question_number);
      setCurrentQuestion(response.current_question);

      console.log(
        "New question:",
        response.current_question
      );

      // Show the candidate the new question before recording.
      setAnswerCaptured(false);
      setWaitingForNextQuestion(true);

    } catch (err) {
      console.error("❌ ANSWER SUBMISSION FAILED", err);

      setAnswerCaptured(false);
      setWaitingForNextQuestion(false);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to process your response. Please try again."
      );

    } finally {
      console.log("🔄 Resetting submission state");

      submittingRef.current = false;

      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // VOICE ANSWER
  // --------------------------------------------------

  const handleTranscriptReady = async (
    transcript: string
  ) => {
    console.log("📝 TRANSCRIPT RECEIVED FROM RECORDER");

    await processAnswer(transcript);
  };

  // --------------------------------------------------
  // TEXT ANSWER
  // --------------------------------------------------

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      alert("Please enter your answer before continuing.");
      return;
    }

    await processAnswer(answer);

    setAnswer("");
  };

  // --------------------------------------------------
  // PROGRESS
  // --------------------------------------------------

  const progressPercentage = Math.min(
    (questionNumber / maxQuestions) * 100,
    100
  );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="interview-room">

      {/* TOP BAR */}

      <header className="interview-topbar">

        <div className="interview-brand">
          <div className="brand-icon">
            <Brain size={20} />
          </div>

          <div>
            <strong>Assessly AI</strong>
            <span>Mock Interview Session</span>
          </div>
        </div>

        <div className="interview-status">
          <span className="live-dot" />

          {interviewCompleted
            ? "Interview completed"
            : "Session in progress"}
        </div>

        <div className="interview-timer">
          <Clock size={17} />
          {formatTime(elapsedSeconds)}
        </div>

      </header>

      {/* MAIN */}

      <main className="interview-main">

        {/* INTERVIEWER */}

        <section className="interviewer-panel">

          <div className="interviewer-avatar-container">
            <div className="avatar-glow" />

            <div className="interviewer-avatar">
              <Brain size={52} />
            </div>
          </div>

          <h2>AI Interviewer</h2>

          <p className="interviewer-subtitle">
            {config.role}
          </p>

          <div className="ai-speaking-status">
            <span className="status-indicator" />

            {interviewCompleted
              ? "Interview finished"
              : answerCaptured
              ? "Response captured"
              : waitingForNextQuestion
              ? "Next question ready"
              : isVoiceMode
              ? "Voice interview"
              : "Ready for your response"}
          </div>

          <div className="interview-details">

            <div>
              <span>Interview type</span>
              <strong>{config.interviewType}</strong>
            </div>

            <div>
              <span>Difficulty</span>
              <strong>{config.difficulty}</strong>
            </div>

            <div>
              <span>Experience</span>
              <strong>{config.experience}</strong>
            </div>

            <div>
              <span>Duration</span>
              <strong>{config.duration}</strong>
            </div>

          </div>

        </section>

        {/* QUESTION PANEL */}

        <section className="question-panel">

          {/* QUESTION HEADER */}

          <div className="question-header">

            <div>
              <span className="question-label">
                {interviewCompleted
                  ? "INTERVIEW COMPLETED"
                  : `QUESTION ${questionNumber}`}
              </span>

              <h1>Interview Session</h1>
            </div>

            <div className="question-progress">
              {questionNumber} / {maxQuestions}
            </div>

          </div>

          {/* PROGRESS BAR */}

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${progressPercentage}%`,
              }}
            />
          </div>

          {/* QUESTION */}

          <div className="question-content">

            <div className="question-icon">
              <MessageSquare size={22} />
            </div>

            <h2 className={questionSpeaking ? "question-speaking-text" : ""}>
  {interviewCompleted
    ? "You've completed your interview!"
    : isVoiceMode
    ? displayedQuestion || "Listen to the question..."
    : currentQuestion}

  {questionSpeaking && (
    <Volume2
      size={20}
      className="question-audio-icon"
    />
  )}
</h2>

            <p>
              {interviewCompleted
                ? "Thank you for completing your mock interview. Your session has ended."
                : answerCaptured
                ? "Your answer has been captured successfully."
                : waitingForNextQuestion
                ? "Take a moment to read the next question before answering."
                : isVoiceMode
                ? "Speak naturally. Your answer will automatically be processed after you stop speaking."
                : "Take your time to think through your answer. Explain your approach clearly and provide examples wherever possible."}
            </p>

          </div>



          {/* RESPONSE AREA */}

          {!interviewCompleted && (
            <>

              {/* TEXT MODE */}

              {config.mode === "Text" && (
                <div className="response-area">

                  <div className="response-header">
                    <span>Your response</span>

                    <span className="response-mode">
                      Text mode
                    </span>
                  </div>

                  <textarea
                    placeholder="Type your answer here..."
                    value={answer}
                    onChange={(event) =>
                      setAnswer(event.target.value)
                    }
                    disabled={submitting}
                  />

                </div>
              )}

              {/* VOICE MODE */}

              {isVoiceMode && (
                <div className="response-area">

                  <div className="response-header">
                    <span>Your voice response</span>

                    <span className="response-mode">
                      Voice mode
                    </span>
                  </div>

                  {/* ANSWER CAPTURED TRANSITION */}

                  {answerCaptured ? (
                    <div className="answer-transition">

                      <div className="capture-success-icon">
                        <CheckCircle size={48} />
                      </div>

                      <h2 className="capture-success-title">
                        Answer captured successfully!
                      </h2>

                      <p className="capture-success-description">
                        Your response has been recorded.
                      </p>

                      <div className="capture-audio-indicator">
                        <div className="capture-waveform">
                          {Array.from({ length: 24 }).map(
                            (_, index) => (
                              <div
                                key={index}
                                className="capture-wave-bar"
                                style={{
                                  animationDelay: `${index * 0.04}s`,
                                }}
                              />
                            )
                          )}
                        </div>

                        <span className="capture-status">
                          <CheckCircle size={15} />
                          Audio captured
                        </span>
                      </div>

                      <div className="next-question-transition">

                        <Loader2
                          size={20}
                          className="transition-spinner"
                        />

                        <div>
                          <strong>
                            Moving to the next question
                          </strong>

                          <p>
                            Preparing your next question...
                          </p>
                        </div>

                      </div>

                    </div>
                  ) : waitingForNextQuestion ? (
                    <div className="next-question-ready">

                      <div className="next-question-icon">
                        <MessageSquare size={32} />
                      </div>

                      <h3>Next question is ready</h3>

                      <p>
                        Read the question carefully.
                        Recording will start automatically.
                      </p>

                      <div className="reading-countdown">
                        <span className="reading-dot" />
                        <span>
                          Preparing microphone...
                        </span>
                      </div>

                    </div>
                  ) : submitting ? (
                    <div className="voice-recorder">

                      <div className="voice-mic-circle">
                        <Mic size={32} />
                      </div>

                      <div className="voice-recorder-status">
                        <span className="voice-status-dot active" />

                        <span>
                          Processing your response...
                        </span>
                      </div>

                      <p className="voice-recorder-hint">
                        Preparing your next question
                      </p>

                    </div>
                  ) : !questionReady ? (
  <div className="question-speech-state">
    <Volume2 size={28} />

    <p>
      {questionSpeaking
        ? "AI interviewer is speaking..."
        : "Preparing question audio..."}
    </p>

    <p>
      Your microphone will start automatically after the question.
    </p>
  </div>
) : (
  <VoiceAnswerRecorder
    key={questionNumber}
    onTranscriptReady={handleTranscriptReady}
    silenceDuration={6500}
  />
)}

                </div>
              )}

              {/* ERROR */}

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {/* CONTROLS */}

              <div className="interview-controls">

                {config.mode === "Voice + Webcam" && (
                  <button
                    className={`control-button ${
                      cameraEnabled ? "control-active" : ""
                    }`}
                    onClick={() =>
                      setCameraEnabled((enabled) => !enabled)
                    }
                    title="Toggle camera"
                    type="button"
                  >
                    {cameraEnabled ? (
                      <Video size={20} />
                    ) : (
                      <VideoOff size={20} />
                    )}
                  </button>
                )}

                <div className="control-spacer" />

                {/* TEXT SUBMISSION */}

                {config.mode === "Text" && (
                  <button
                    className="next-question-button"
                    onClick={handleSubmitAnswer}
                    disabled={submitting}
                    type="button"
                  >
                    {submitting
                      ? "Submitting..."
                      : "Submit Answer"}

                    {!submitting && (
                      <ArrowRight size={17} />
                    )}
                  </button>
                )}

                {/* END INTERVIEW */}

                <button
                  className="end-interview-button"
                  onClick={endInterview}
                  type="button"
                >
                  <PhoneOff size={17} />
                  End Interview
                </button>

              </div>

            </>
          )}

          {/* COMPLETION */}

          {interviewCompleted && (
            <div className="interview-controls">

              <button
                className="end-interview-button"
                onClick={endInterview}
                type="button"
              >
                Return to Dashboard
              </button>

            </div>
          )}

        </section>

      </main>

      {/* FOOTER */}

      <footer className="interview-bottom">

        <span>
          <Brain size={15} />
          Powered by Assessly AI
        </span>

        <span>
          {isVoiceMode
            ? "Voice recording enabled"
            : "Text interview mode"}
        </span>

      </footer>

    </div>
  );
}