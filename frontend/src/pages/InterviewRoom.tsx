
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Clock,
  Mic,
  MicOff,
  MessageSquare,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";
import type { InterviewConfig } from "./InterviewSetup";

interface InterviewRoomProps {
  config: InterviewConfig;
  onEnd: () => void;
}

const questions = [
  "Tell me about yourself and your experience.",
  "Can you explain a challenging technical problem you recently solved?",
  "How do you design scalable backend services?",
  "Can you explain the architecture of one of your projects?",
  "How do you handle failures and exceptions in production systems?",
];

export default function InterviewRoom({
  config,
  onEnd,
}: InterviewRoomProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [micEnabled, setMicEnabled] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [answer, setAnswer] = useState("");

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((question) => question + 1);
      setAnswer("");
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((question) => question - 1);
      setAnswer("");
    }
  };

  return (
    <div className="interview-room">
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
          Session in progress
        </div>

        <div className="interview-timer">
          <Clock size={17} />
          {formatTime(elapsedSeconds)}
        </div>
      </header>

      <main className="interview-main">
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
            Ready for your response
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

        <section className="question-panel">
          <div className="question-header">
            <div>
              <span className="question-label">
                QUESTION {currentQuestion + 1}
              </span>

              <h1>Interview Session</h1>
            </div>

            <div className="question-progress">
              {currentQuestion + 1} / {questions.length}
            </div>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${
                  ((currentQuestion + 1) / questions.length) * 100
                }%`,
              }}
            />
          </div>

          <div className="question-content">
            <div className="question-icon">
              <MessageSquare size={22} />
            </div>

            <h2>{questions[currentQuestion]}</h2>

            <p>
              Take your time to think through your answer.
              Explain your approach clearly and provide examples
              wherever possible.
            </p>
          </div>

          <div className="response-area">
            <div className="response-header">
              <span>Your response</span>
              <span className="response-mode">
                {config.mode === "Text" ? "Text mode" : "Voice mode"}
              </span>
            </div>

            {config.mode === "Text" ? (
              <textarea
                placeholder="Type your answer here..."
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
              />
            ) : (
              <div className="voice-response">
                <div className="voice-wave">
                  {[12, 22, 35, 18, 28, 42, 20, 32, 15, 38, 25, 16, 30, 42, 20, 35, 14, 26, 38, 18].map(
                    (height, index) => (
                      <div
                        key={index}
                        className="wave-bar"
                        style={{ height: `${height}px` }}
                      />
                    )
                  )}
                </div>

                <p>
                  {micEnabled
                    ? "Microphone enabled. Voice functionality will be connected next."
                    : "Enable your microphone when you're ready to answer."}
                </p>
              </div>
            )}
          </div>

          <div className="interview-controls">
            <button
              className={`control-button ${
                micEnabled ? "control-active" : ""
              }`}
              onClick={() => setMicEnabled((enabled) => !enabled)}
              title="Toggle microphone"
            >
              {micEnabled ? <Mic size={20} /> : <MicOff size={20} />}
            </button>

            {config.mode === "Voice + Webcam" && (
              <button
                className={`control-button ${
                  cameraEnabled ? "control-active" : ""
                }`}
                onClick={() => setCameraEnabled((enabled) => !enabled)}
                title="Toggle camera"
              >
                {cameraEnabled ? <Video size={20} /> : <VideoOff size={20} />}
              </button>
            )}

            <div className="control-spacer" />

            <button
              className="navigation-button"
              onClick={previousQuestion}
              disabled={currentQuestion === 0}
            >
              <ArrowLeft size={17} />
              Previous
            </button>

            {currentQuestion === questions.length - 1 ? (
              <button className="end-interview-button" onClick={onEnd}>
                <PhoneOff size={17} />
                End Interview
              </button>
            ) : (
              <button
                className="next-question-button"
                onClick={nextQuestion}
              >
                Next Question
                <ArrowRight size={17} />
              </button>
            )}
          </div>
        </section>
      </main>

      <footer className="interview-bottom">
        <span>
          <Brain size={15} />
          Powered by Assessly AI
        </span>

        <span>
          Your interview progress is being tracked
        </span>
      </footer>
    </div>
  );
}
