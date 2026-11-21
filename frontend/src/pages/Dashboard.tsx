import type { ReactNode } from "react";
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

interface DashboardProps {
  onStartInterview: () => void;
}

export default function Dashboard({
  onStartInterview,
}: DashboardProps) {
  return (
    <div className="dashboard">

      {/* Welcome */}
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR INTERVIEW WORKSPACE</p>

          <h2>Good evening, Srinija</h2>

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
          value="0"
          subtitle="Start your first session"
          icon={<Mic size={19} />}
        />

        <StatCard
          title="Average score"
          value="--"
          subtitle="Across all interviews"
          icon={<Target size={19} />}
        />

        <StatCard
          title="Practice time"
          value="0 min"
          subtitle="Total learning time"
          icon={<Clock3 size={19} />}
        />

        <StatCard
          title="Improvement"
          value="--"
          subtitle="Track your progress"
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

            <button className="text-button">
              View all
            </button>
          </div>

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