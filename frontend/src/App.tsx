
import { useState, useEffect } from "react";
import { Brain } from "lucide-react";

import { checkBackendHealth, startInterview } from "./services/api";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import InterviewRoom from "./pages/InterviewRoom";
import InterviewSetup, {
  type InterviewConfig,
} from "./pages/InterviewSetup";
import Performance from "./pages/Performance";
import InterviewHistory from "./pages/InterviewHistory";

interface InterviewSession {
  sessionId: string;
  question: string;
  questionNumber: number;
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [interviewConfig, setInterviewConfig] =
    useState<InterviewConfig | null>(null);

  const [interviewSession, setInterviewSession] =
    useState<InterviewSession | null>(null);

  const [backendStatus, setBackendStatus] =
    useState("Checking...");

  useEffect(() => {
    checkBackendHealth()
      .then(() => setBackendStatus("Connected"))
      .catch(() => setBackendStatus("Disconnected"));
  }, []);

  const handleStartInterview = async (
    config: InterviewConfig
  ) => {
    try {
      const response = await startInterview(config);

      setInterviewConfig(config);

      setInterviewSession({
        sessionId: response.session_id,
        question: response.current_question,
        questionNumber: response.question_number,
      });

      setActivePage("Interview");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to start interview"
      );
    }
  };

  const handleEndInterview = () => {
    setInterviewConfig(null);
    setInterviewSession(null);
    setActivePage("Dashboard");
  };

  const pageTitle =
    activePage === "Dashboard"
      ? "Dashboard"
      : activePage === "New Interview"
      ? "New Interview"
      : activePage;

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <div className="main-content">
        <Header pageTitle={pageTitle} />

        <main className="page-content">
          {/* Dashboard */}
          {activePage === "Dashboard" && (
            <Dashboard
  onStartInterview={() => setActivePage("New Interview")}
  onViewHistory={() => setActivePage("Interview History")}
  onViewPerformance={() => setActivePage("Performance")}
/>
          )}

          {/* New Interview Setup */}
          {activePage === "New Interview" && (
            <InterviewSetup
              onBack={() =>
                setActivePage("Dashboard")
              }
              onStart={handleStartInterview}
            />
          )}

          {/* Active Interview */}
          {activePage === "Interview" &&
            interviewConfig &&
            interviewSession && (
              <InterviewRoom
                config={interviewConfig}
                sessionId={interviewSession.sessionId}
                initialQuestion={
                  interviewSession.question
                }
                initialQuestionNumber={
                  interviewSession.questionNumber
                }
                onEnd={handleEndInterview}
              />
            )}

          {/* Interview History */}
          {activePage === "Interview History" && (
            <InterviewHistory />
          )}

          {/* Performance */}
          {activePage === "Performance" && (
            <Performance />
          )}

          {/* Placeholder for other pages */}
          {activePage !== "Dashboard" &&
            activePage !== "New Interview" &&
            activePage !== "Interview" &&
            activePage !== "Interview History" &&
            activePage !== "Performance" && (
              <div className="placeholder-page">
                <div className="placeholder-icon">
                  <Brain size={32} />
                </div>

                <h1>{activePage}</h1>

                <p>This section is coming soon.</p>
              </div>
            )}

          {/* Temporary Backend Connection Indicator */}
          <div>
            Backend: {backendStatus}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
