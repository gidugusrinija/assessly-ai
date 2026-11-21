
import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Clock,
  FileText,
  Mic,
  Monitor,
  Upload,
  Video,
  Zap,
} from "lucide-react";

interface InterviewSetupProps {
  onBack: () => void;
  onStart: (config: InterviewConfig) => void;
}

export interface InterviewConfig {
  role: string;
  experience: string;
  interviewType: string;
  duration: string;
  difficulty: string;
  mode: string;
  jobDescription: string;
  resume: File | null;
}

export default function InterviewSetup({
  onBack,
  onStart,
}: InterviewSetupProps) {
  const [config, setConfig] = useState<InterviewConfig>({
    role: "",
    experience: "1-3 years",
    interviewType: "Technical",
    duration: "30 minutes",
    difficulty: "Adaptive",
    mode: "Voice",
    jobDescription: "",
    resume: null,
  });

  const updateConfig = (key: keyof InterviewConfig, value: any) => {
    setConfig((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (!config.role.trim()) {
    alert("Please enter a job role.");
    return;
  }

  onStart(config);
};

  return (
    <div className="setup-page">
      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="setup-heading">
        <div>
          <div className="eyebrow">INTERVIEW CONFIGURATION</div>
          <h1>Prepare your interview</h1>
          <p>
            Customize your mock interview experience based on your career goals.
          </p>
        </div>

        <div className="setup-heading-icon">
          <Zap size={26} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="setup-form">
        <div className="setup-card">
          <div className="setup-section-heading">
            <div className="section-icon">
              <BriefcaseBusiness size={19} />
            </div>
            <div>
              <h2>Interview Details</h2>
              <p>Tell us what position you're preparing for.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field full-width">
              <label>Job Role <span>*</span></label>
              <input
                type="text"
                placeholder="e.g. Python Backend Developer"
                value={config.role}
                onChange={(e) => updateConfig("role", e.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Experience Level</label>
              <select
                value={config.experience}
                onChange={(e) => updateConfig("experience", e.target.value)}
              >
                <option>Fresher</option>
                <option>0-1 years</option>
                <option>1-3 years</option>
                <option>3-5 years</option>
                <option>5-8 years</option>
                <option>8+ years</option>
              </select>
            </div>

            <div className="form-field">
              <label>Interview Type</label>
              <select
                value={config.interviewType}
                onChange={(e) => updateConfig("interviewType", e.target.value)}
              >
                <option>Technical</option>
                <option>Behavioral</option>
                <option>HR</option>
                <option>System Design</option>
                <option>Mixed</option>
              </select>
            </div>
          </div>
        </div>

        <div className="setup-card">
          <div className="setup-section-heading">
            <div className="section-icon">
              <Clock size={19} />
            </div>
            <div>
              <h2>Interview Preferences</h2>
              <p>Choose how challenging and long your session should be.</p>
            </div>
          </div>

          <div className="form-field">
            <label>Interview Duration</label>
            <div className="option-grid duration-grid">
              {["15 minutes", "30 minutes", "45 minutes", "60 minutes"].map(
                (duration) => (
                  <button
                    type="button"
                    key={duration}
                    className={`option-card ${
                      config.duration === duration ? "selected" : ""
                    }`}
                    onClick={() => updateConfig("duration", duration)}
                  >
                    <Clock size={17} />
                    {duration}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="form-field">
            <label>Difficulty Level</label>
            <div className="option-grid">
              {["Easy", "Medium", "Hard", "Adaptive"].map((difficulty) => (
                <button
                  type="button"
                  key={difficulty}
                  className={`option-card ${
                    config.difficulty === difficulty ? "selected" : ""
                  }`}
                  onClick={() => updateConfig("difficulty", difficulty)}
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="setup-card">
          <div className="setup-section-heading">
            <div className="section-icon">
              <Mic size={19} />
            </div>
            <div>
              <h2>Interview Mode</h2>
              <p>Choose how you want to interact with your interviewer.</p>
            </div>
          </div>

          <div className="mode-grid">
            {[
              {
                id: "Voice",
                icon: Mic,
                title: "Voice Interview",
                description: "Speak naturally with your AI interviewer.",
              },
              {
                id: "Text",
                icon: Monitor,
                title: "Text Interview",
                description: "Answer questions by typing.",
              },
              {
                id: "Voice + Webcam",
                icon: Video,
                title: "Voice + Webcam",
                description: "Voice interaction with optional visual context.",
              },
            ].map((mode) => {
              const Icon = mode.icon;

              return (
                <button
                  type="button"
                  key={mode.id}
                  className={`mode-card ${
                    config.mode === mode.id ? "selected" : ""
                  }`}
                  onClick={() => updateConfig("mode", mode.id)}
                >
                  <div className="mode-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{mode.title}</h3>
                  <p>{mode.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="setup-card">
          <div className="setup-section-heading">
            <div className="section-icon">
              <FileText size={19} />
            </div>
            <div>
              <h2>Personalize Your Interview</h2>
              <p>Give the AI additional context for a more relevant interview.</p>
            </div>
          </div>

          <div className="form-field">
            <label>Job Description</label>
            <textarea
              placeholder="Paste the job description here..."
              rows={6}
              value={config.jobDescription}
              onChange={(e) => updateConfig("jobDescription", e.target.value)}
            />
          </div>

          <div className="form-field">
            <label>Resume</label>
            <label className="upload-box">
              <Upload size={23} />
              <strong>
                {config.resume
                  ? config.resume.name
                  : "Upload your resume"}
              </strong>
              <span>PDF format recommended</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                hidden
                onChange={(e) =>
                  updateConfig("resume", e.target.files?.[0] || null)
                }
              />
            </label>
          </div>
        </div>

        <div className="setup-footer">
          <button type="button" className="secondary-button" onClick={onBack}>
            Cancel
          </button>

          <button type="submit" className="primary-button">
            Start Interview
            <ArrowRight size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}
