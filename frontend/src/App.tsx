
import { useState } from "react";
import { Brain } from "lucide-react";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import InterviewRoom from "./pages/InterviewRoom";
import InterviewSetup, {
  type InterviewConfig,
} from "./pages/InterviewSetup";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [interviewConfig, setInterviewConfig] =
    useState<InterviewConfig | null>(null);

  const handleStartInterview = (config: InterviewConfig) => {
    setInterviewConfig(config);
    setActivePage("Interview");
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
          {activePage === "Dashboard" && (
            <Dashboard
              onStartInterview={() => setActivePage("New Interview")}
            />
          )}

          {activePage === "New Interview" && (
            <InterviewSetup
              onBack={() => setActivePage("Dashboard")}
              onStart={handleStartInterview}
            />
          )}

          {activePage === "Interview" && interviewConfig && (
  <InterviewRoom
    config={interviewConfig}
    onEnd={() => setActivePage("Dashboard")}
  />
)}

          {activePage !== "Dashboard" &&
            activePage !== "New Interview" &&
            activePage !== "Interview" && (
              <div className="placeholder-page">
                <div className="placeholder-icon">
                  <Brain size={32} />
                </div>

                <h1>{activePage}</h1>
                <p>This section is coming soon.</p>
              </div>
            )}
        </main>
      </div>
    </div>
  );
}

export default App;
