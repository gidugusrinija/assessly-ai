
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Clock3,
  Target,
  TrendingUp,
  Mic,
  MessageSquare,
  Code2,
  CalendarDays,
  ChevronRight,
  Sparkles,
  Brain,
} from "lucide-react";

import { getInterviewHistory, type InterviewHistoryItem } from "../services/api";

interface DashboardProps {
  onStartInterview: () => void;
  onViewHistory: () => void;
  onViewPerformance: () => void;
}

export default function Dashboard({
  onStartInterview,
  onViewHistory,
  onViewPerformance,
}: DashboardProps) {
  const [interviews, setInterviews] = useState<InterviewHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const history = await getInterviewHistory();

        const completed = history.filter(
          (interview) => interview.status === "completed"
        );

        setInterviews(completed);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    void fetchDashboardData();
  }, []);

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
      ? "Good afternoon"
      : "Good evening";

  const totalInterviews = interviews.length;

  const scoredInterviews = interviews.filter(
    (interview) => interview.overall_score !== null &&
                   interview.overall_score !== undefined
  );

  const averageScore =
    scoredInterviews.length > 0
      ? Math.round(
          scoredInterviews.reduce(
            (total, interview) => total + interview.overall_score!,
            0
          ) / scoredInterviews.length
        )
      : null;
  
  const latestScoredInterviews = [...scoredInterviews].sort(
    (a, b) =>
      new Date(b.created_at ?? "").getTime() -
      new Date(a.created_at ?? "").getTime()
  );

  const improvement =
    latestScoredInterviews.length >= 2
      ? latestScoredInterviews[0].overall_score! -
        latestScoredInterviews[1].overall_score!
      : null;

  const totalPracticeMinutes = interviews.reduce(
    (total, interview) => total + parseDuration(interview.duration),
    0
  );

  const recentInterviews = [...interviews]
    .sort(
      (a, b) =>
        new Date(b.created_at ?? "").getTime() -
        new Date(a.created_at ?? "").getTime()
    )
    .slice(0, 3);

  return (
    <div className="dashboard">

      {/* Welcome */}
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR INTERVIEW WORKSPACE</p>

          <h2>{greeting}, Srinija</h2>

          <p className="welcome-description">
            Ready to sharpen your interview skills?
          </p>
        </div>

        <button
          className="primary-button"
          onClick={onStartInterview}
        >
          <Mic size={18} />
          Start an interview
        </button>
      </section>

      {/* Hero */}
      <section className="hero-card">

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={14} />
            AI-powered mock interviews
          </div>

          <h3>
            Practice smarter.
            <br />
            Interview confidently.
          </h3>

          <p>
            Experience realistic interviews with an AI that listens,
            adapts to your answers, and challenges you with intelligent
            follow-up questions.
          </p>

          <button
            className="hero-button"
            onClick={onStartInterview}
          >
            Start your interview
            <ArrowUpRight size={17} />
          </button>

        </div>

        <div className="hero-visual">

          <div className="visual-ring ring-one" />
          <div className="visual-ring ring-two" />
          <div className="visual-ring ring-three" />

          <div className="visual-core">
            <Brain size={36} />
          </div>

          <div className="floating-icon icon-mic">
            <Mic size={19} />
          </div>

          <div className="floating-icon icon-code">
            <Code2 size={19} />
          </div>

          <div className="floating-icon icon-target">
            <Target size={19} />
          </div>

        </div>

      </section>

      {/* Stats */}
      <section className="stats-grid">

        <StatCard
          title="Interviews completed"
          value={loading ? "..." : String(totalInterviews)}
          subtitle={
            totalInterviews === 0
              ? "Start your first session"
              : "Completed practice sessions"
          }
          icon={<Mic size={19} />}
        />

        <StatCard
          title="Average score"
          value={
            loading
              ? "..."
              : averageScore !== null
              ? `${averageScore}%`
              : "--"
          }
          subtitle="Across all interviews"
          icon={<Target size={19} />}
        />

        <StatCard
          title="Practice time"
          value={
            loading
              ? "..."
              : formatPracticeTime(totalPracticeMinutes)
          }
          subtitle="Total learning time"
          icon={<Clock3 size={19} />}
        />

        <StatCard
          title="Improvement"
          value={
            loading
              ? "..."
              : improvement !== null
              ? `${improvement > 0 ? "+" : ""}${improvement}%`
              : "--"
          }
          subtitle={
            improvement === null
              ? "Complete more interviews"
              : improvement > 0
              ? "Compared to previous interview"
              : improvement < 0
              ? "Compared to previous interview"
              : "Score maintained"
          }
          icon={<TrendingUp size={19} />}
        />

      </section>

      {/* Bottom content */}
      <section className="dashboard-grid">

        {/* Recent interviews */}
        <div className="dashboard-card">

          <div className="card-header">
            <div>
              <h3>Recent interviews</h3>
              <p>Your latest practice sessions</p>
            </div>

            <button
              className="text-button"
              onClick={onViewHistory}
            >
              View all
            </button>
          </div>

          {loading ? (
            <div className="empty-state">
              <p>Loading interviews...</p>
            </div>
          ) : recentInterviews.length === 0 ? (
            <div className="empty-state">

              <div className="empty-state-icon">
                <MessageSquare size={23} />
              </div>

              <h4>No interviews yet</h4>

              <p>
                Your completed sessions will appear here.
              </p>

              <button
                className="empty-state-button"
                onClick={onStartInterview}
              >
                Start practicing
                <ChevronRight size={15} />
              </button>

            </div>
          ) : (
            <div className="recent-interviews-list">

              {recentInterviews.map((interview) => (
                <div
                  className="recent-interview-item"
                  key={interview.id}
                >

                  <div className="recent-interview-icon">
                    <Code2 size={18} />
                  </div>

                  <div className="recent-interview-details">
                    <h4>{interview.role}</h4>

                    <p>
                      {formatDate(interview.created_at)}
                      {" · "}
                      {interview.interview_type}
                    </p>
                  </div>

                  <div className="recent-interview-score">
                    {interview.overall_score !== null &&
                    interview.overall_score !== undefined
                      ? `${interview.overall_score}%`
                      : "--"}
                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

        {/* Quick start */}
        <div className="dashboard-card">

          <div className="card-header">
            <div>
              <h3>Quick start</h3>
              <p>Choose what you want to practice</p>
            </div>
          </div>

          <div className="quick-start-list">

            <QuickStartCard
              icon={<Code2 size={20} />}
              title="Technical interview"
              description="Python, backend, system design"
              variant="violet"
              onClick={onStartInterview}
            />

            <QuickStartCard
              icon={<MessageSquare size={20} />}
              title="Behavioral interview"
              description="Communication & situational questions"
              variant="blue"
              onClick={onStartInterview}
            />

            <QuickStartCard
              icon={<CalendarDays size={20} />}
              title="Custom interview"
              description="Configure your own interview"
              variant="amber"
              onClick={onStartInterview}
            />

          </div>

        </div>

      </section>

      {/* Performance shortcut */}
      {totalInterviews > 0 && (
        <button
          className="dashboard-performance-link"
          onClick={onViewPerformance}
        >
          <TrendingUp size={18} />
          View your performance analytics
          <ArrowUpRight size={17} />
        </button>
      )}

    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
}) {
  return (
    <div className="stat-card">

      <div className="stat-card-top">
        <span>{title}</span>

        <div className="stat-icon">
          {icon}
        </div>
      </div>

      <h3>{value}</h3>

      <p>{subtitle}</p>

    </div>
  );
}

function QuickStartCard({
  icon,
  title,
  description,
  variant,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  variant: string;
  onClick: () => void;
}) {
  return (
    <button
      className="quick-start-card"
      onClick={onClick}
    >
      <div className={`quick-start-icon ${variant}`}>
        {icon}
      </div>

      <div className="quick-start-content">
        <h4>{title}</h4>
        <p>{description}</p>
      </div>

      <ChevronRight
        size={18}
        className="quick-start-chevron"
      />
    </button>
  );
}

function parseDuration(duration: string | number | null | undefined): number {
  if (!duration) return 0;

  if (typeof duration === "number") {
    return duration;
  }

  const match = duration.match(/\d+/);

  return match ? Number(match[0]) : 0;
}

function formatPracticeTime(minutes: number): string {
  if (minutes === 0) return "0 min";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "Date unavailable";

  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
