
import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Loader2,
  Trophy,
  Target,
  TrendingUp,
  AlertCircle,
  Download
} from "lucide-react";

import {
  getInterviewHistory,
  getInterviewDetails,
  type InterviewHistoryItem,
  type InterviewDetail,
  type FinalInterviewReport,
  type AnswerEvaluation,
} from "../services/api";

export default function InterviewHistory() {
  const [interviews, setInterviews] = useState<InterviewHistoryItem[]>([]);

  const [selectedInterview, setSelectedInterview] =
    useState<InterviewDetail | null>(null);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getInterviewHistory();
      setInterviews(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load interview history"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectInterview = async (interviewId: string) => {
    try {
      setDetailLoading(true);
      setError("");

      const details = await getInterviewDetails(interviewId);

      setSelectedInterview(details);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load interview details"
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedInterview(null);
    setError("");
  };

  const handleDownloadReport = () => {
  if (!selectedInterview) return;

  const report =
    selectedInterview.evaluation_report?.final_report;

  const evaluations =
    selectedInterview.evaluation_report?.answer_evaluations ?? [];

  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;

  // Colors
  const primaryColor: [number, number, number] = [91, 67, 219];
  const darkColor: [number, number, number] = [35, 35, 45];
  const grayColor: [number, number, number] = [110, 110, 120];

  let y = 20;

  // Header
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 12, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...darkColor);

  doc.text("Assessly AI", margin, y + 8);

  doc.setFontSize(10);
  doc.setTextColor(...grayColor);

  doc.text(
    "INTERVIEW EVALUATION REPORT",
    margin,
    y + 15
  );

  y += 30;

  // Role
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...darkColor);

  doc.text(
    selectedInterview.role || "Interview Report",
    margin,
    y
  );

  y += 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...grayColor);

  const interviewDetails = [
    `${selectedInterview.interview_type} Interview`,
    selectedInterview.experience,
    `${selectedInterview.duration} minutes`,
    formatDate(selectedInterview.created_at),
  ].filter(Boolean);

  doc.text(interviewDetails.join(" | "), margin, y);

  y += 15;

  // Overall score
  doc.setFillColor(245, 243, 255);
  doc.roundedRect(
    margin,
    y,
    pageWidth - margin * 2,
    25,
    3,
    3,
    "F"
  );

  doc.setTextColor(...primaryColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  doc.text("OVERALL SCORE", margin + 5, y + 9);

  doc.setFontSize(20);

  doc.text(
    `${report?.overall_score ?? "--"}/5`,
    pageWidth - margin - 5,
    y + 17,
    { align: "right" }
  );

  y += 35;

  // Recommendation
  if (report?.recommendation) {
    doc.setFontSize(11);
    doc.setTextColor(...darkColor);
    doc.setFont("helvetica", "bold");

    doc.text("Recommendation", margin, y);

    y += 7;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(...primaryColor);

    doc.text(report.recommendation, margin, y);

    y += 12;
  }

  // Summary
  if (report?.summary) {
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...darkColor);

    doc.text("Interview Summary", margin, y);

    y += 7;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const summaryLines = doc.splitTextToSize(
      report.summary,
      pageWidth - margin * 2
    );

    doc.text(summaryLines, margin, y);

    y += summaryLines.length * 5 + 8;
  }

  // Skill assessment
  if (report?.skill_assessments?.length) {
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...darkColor);

    doc.text("Skill Assessment", margin, y);

    y += 4;

    autoTable(doc, {
      startY: y,
      head: [["Skill", "Score", "Feedback"]],
      body: report.skill_assessments.map((skill) => [
        skill.skill,
        `${skill.score}/5`,
        skill.feedback,
      ]),
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: {
        fillColor: primaryColor,
        textColor: 255,
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
        overflow: "linebreak",
      },
    });

    y = (doc as any).lastAutoTable.finalY + 12;
  }

  // Strengths
  if (report?.strengths?.length) {
    y = addTextSection(
      doc,
      "Strengths",
      report.strengths,
      y,
      margin,
      pageWidth
    );
  }

  // Weaknesses
  if (report?.weaknesses?.length) {
    y = addTextSection(
      doc,
      "Areas to Improve",
      report.weaknesses,
      y,
      margin,
      pageWidth
    );
  }

  // Communication feedback
  if (report?.communication_feedback) {
    y = addTextSection(
      doc,
      "Communication Feedback",
      [report.communication_feedback],
      y,
      margin,
      pageWidth
    );
  }

  // Improvement suggestions
  if (report?.improvement_suggestions?.length) {
    y = addTextSection(
      doc,
      "Improvement Suggestions",
      report.improvement_suggestions,
      y,
      margin,
      pageWidth
    );
  }

  // Answer evaluations
  if (evaluations.length) {
    doc.addPage();

    y = 20;

    doc.setFontSize(15);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...darkColor);

    doc.text("Answer-by-Answer Evaluation", margin, y);

    y += 5;

    autoTable(doc, {
      startY: y,
      head: [
        [
          "Question",
          "Correctness",
          "Relevance",
          "Depth",
          "Communication",
          "Feedback",
        ],
      ],
      body: evaluations.map((evaluation, index) => [
        `Question ${index + 1}`,
        `${evaluation.correctness}/5`,
        `${evaluation.relevance}/5`,
        `${evaluation.depth}/5`,
        `${evaluation.communication}/5`,
        evaluation.feedback,
      ]),
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: {
        fillColor: primaryColor,
        textColor: 255,
      },
      styles: {
        fontSize: 8,
        cellPadding: 3,
        overflow: "linebreak",
      },
      columnStyles: {
        0: { cellWidth: 22 },
        1: { cellWidth: 20 },
        2: { cellWidth: 20 },
        3: { cellWidth: 15 },
        4: { cellWidth: 25 },
      },
    });

    // Detailed strengths and weaknesses
    evaluations.forEach((evaluation, index) => {
      doc.addPage();

      let questionY = 20;

      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...darkColor);

      doc.text(`Question ${index + 1}`, margin, questionY);

      questionY += 10;

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");

      doc.text(
        `Correctness: ${evaluation.correctness}/5`,
        margin,
        questionY
      );

      questionY += 6;

      doc.text(
        `Relevance: ${evaluation.relevance}/5`,
        margin,
        questionY
      );

      questionY += 6;

      doc.text(
        `Depth: ${evaluation.depth}/5`,
        margin,
        questionY
      );

      questionY += 6;

      doc.text(
        `Communication: ${evaluation.communication}/5`,
        margin,
        questionY
      );

      questionY += 10;

      questionY = addTextSection(
        doc,
        "Feedback",
        [evaluation.feedback],
        questionY,
        margin,
        pageWidth
      );

      if (evaluation.strengths?.length) {
        questionY = addTextSection(
          doc,
          "Strengths",
          evaluation.strengths,
          questionY,
          margin,
          pageWidth
        );
      }

      if (evaluation.weaknesses?.length) {
        addTextSection(
          doc,
          "Areas to Improve",
          evaluation.weaknesses,
          questionY,
          margin,
          pageWidth
        );
      }
    });
  }

  // Interview Transcript
if (selectedInterview.transcript?.length) {
  doc.addPage();

  y = 20;

  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...darkColor);

  doc.text("Interview Transcript", margin, y);

  y += 12;

  selectedInterview.transcript.forEach((message) => {
    const isCandidate =
      message.role === "user" ||
      message.role === "candidate";

    const label = isCandidate ? "Candidate" : "Interviewer";

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...primaryColor);

    doc.text(label, margin, y);

    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...darkColor);

    const messageLines = doc.splitTextToSize(
      message.content,
      pageWidth - margin * 2
    );

    if (y + messageLines.length * 5 > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }

    doc.text(messageLines, margin, y);

    y += messageLines.length * 5 + 8;
  });
}

  // Footer on all pages
  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);

    doc.setFontSize(8);
    doc.setTextColor(...grayColor);

    doc.text(
      "Generated by Assessly AI",
      margin,
      pageHeight - 10
    );

    doc.text(
      `Page ${page} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 10,
      { align: "right" }
    );
  }

  // Download
  const filename = `Assessly_Report_${selectedInterview.role
    .replace(/[^a-zA-Z0-9]/g, "_")}_${Date.now()}.pdf`;

  doc.save(filename);
};

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Date unavailable";

    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getRecommendationColor = (
    recommendation: string | null
  ) => {
    switch (recommendation) {
      case "Strong Hire":
        return "recommendation-strong-hire";

      case "Hire":
        return "recommendation-hire";

      case "Lean Hire":
        return "recommendation-lean-hire";

      case "Lean No Hire":
        return "recommendation-lean-no-hire";

      case "No Hire":
        return "recommendation-no-hire";

      default:
        return "";
    }
  };

  if (loading) {
    return (
      <div className="history-loading">
        <Loader2 className="spin" size={28} />
        <p>Loading interview history...</p>
      </div>
    );
  }

  // Detailed interview report
  if (selectedInterview) {
    const report: FinalInterviewReport | undefined =
      selectedInterview.evaluation_report?.final_report;

    const evaluations: AnswerEvaluation[] =
      selectedInterview.evaluation_report?.answer_evaluations ?? [];

    return (
      <div className="interview-history-page">
        <button
          className="history-back-button"
          onClick={handleBack}
        >
          <ArrowLeft size={18} />
          Back to History
        </button>

        {error && (
          <div className="history-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="history-detail-header">
  <div>
    <h1>{selectedInterview.role}</h1>

    <p>
      {selectedInterview.interview_type} Interview
      {" · "}
      {selectedInterview.experience}
    </p>
  </div>

  <div className="history-detail-actions">
    <div className="history-detail-score">
      <span>{report?.overall_score ?? "--"}</span>
      <small>/ 5</small>
    </div>

    <button
      className="history-download-button"
      onClick={handleDownloadReport}
    >
      <Download size={17} />
      Download PDF
    </button>
  </div>
</div>

        {report && (
          <>
            {/* Recommendation and Summary */}
            <div className="history-report-card">
              <div className="history-report-recommendation">
                <Trophy size={20} />

                <div>
                  <span>Recommendation</span>

                  <strong
                    className={getRecommendationColor(
                      report.recommendation
                    )}
                  >
                    {report.recommendation}
                  </strong>
                </div>
              </div>

              <div className="history-report-summary">
                <h3>Interview Summary</h3>
                <p>{report.summary}</p>
              </div>
            </div>

            {/* Skill Assessment */}
            <div className="history-report-section">
              <h2>
                <TrendingUp size={20} />
                Skill Assessment
              </h2>

              <div className="history-skill-list">
                {report.skill_assessments?.map(
                  (skill, index) => (
                    <div
                      className="history-skill-card"
                      key={index}
                    >
                      <div className="history-skill-header">
                        <strong>{skill.skill}</strong>

                        <span>{skill.score}/5</span>
                      </div>

                      <div className="history-skill-bar">
                        <div
                          style={{
                            width: `${(skill.score / 5) * 100}%`,
                          }}
                        />
                      </div>

                      <p>{skill.feedback}</p>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Strengths and Weaknesses */}
            <div className="history-report-grid">
              <div className="history-report-section">
                <h2>Strengths</h2>

                {report.strengths?.length ? (
                  <ul>
                    {report.strengths.map(
                      (strength, index) => (
                        <li key={index}>{strength}</li>
                      )
                    )}
                  </ul>
                ) : (
                  <p>No strengths recorded.</p>
                )}
              </div>

              <div className="history-report-section">
                <h2>Areas to Improve</h2>

                {report.weaknesses?.length ? (
                  <ul>
                    {report.weaknesses.map(
                      (weakness, index) => (
                        <li key={index}>{weakness}</li>
                      )
                    )}
                  </ul>
                ) : (
                  <p>No weaknesses recorded.</p>
                )}
              </div>
            </div>

            {/* Communication Feedback */}
            <div className="history-report-section">
              <h2>Communication Feedback</h2>
              <p>{report.communication_feedback}</p>
            </div>

            {/* Improvement Suggestions */}
            <div className="history-report-section">
              <h2>Improvement Suggestions</h2>

              {report.improvement_suggestions?.length ? (
                <ul>
                  {report.improvement_suggestions.map(
                    (suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    )
                  )}
                </ul>
              ) : (
                <p>No improvement suggestions available.</p>
              )}
            </div>
          </>
        )}

        {/* Answer-by-Answer Evaluation */}
        <div className="history-report-section">
          <h2>
            <Target size={20} />
            Answer-by-Answer Evaluation
          </h2>

          {evaluations.length === 0 ? (
            <p>No individual answer evaluations available.</p>
          ) : (
            evaluations.map((evaluation, index) => (
              <div
                className="history-answer-card"
                key={index}
              >
                <h3>Question {index + 1}</h3>

                <div className="history-answer-scores">
                  <span>
                    Correctness: {evaluation.correctness}/5
                  </span>

                  <span>
                    Relevance: {evaluation.relevance}/5
                  </span>

                  <span>
                    Depth: {evaluation.depth}/5
                  </span>

                  <span>
                    Communication: {evaluation.communication}/5
                  </span>
                </div>

                <p>{evaluation.feedback}</p>

                {evaluation.strengths?.length > 0 && (
                  <div>
                    <strong>Strengths</strong>

                    <ul>
                      {evaluation.strengths.map(
                        (item: string, i: number) => (
                          <li key={i}>{item}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}

                {evaluation.weaknesses?.length > 0 && (
                  <div>
                    <strong>Improvements</strong>

                    <ul>
                      {evaluation.weaknesses.map(
                        (item: string, i: number) => (
                          <li key={i}>{item}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Full Interview Transcript */}
        <div className="history-report-section">
          <h2>Interview Transcript</h2>

          {!selectedInterview.transcript ||
          selectedInterview.transcript.length === 0 ? (
            <p>No transcript available for this interview.</p>
          ) : (
            <div className="history-transcript">
              {selectedInterview.transcript.map(
                (message, index) => {
                  const isCandidate =
                    message.role === "user" ||
                    message.role === "candidate";

                  return (
                    <div
                      className={`history-transcript-message ${
                        isCandidate
                          ? "candidate-message"
                          : "interviewer-message"
                      }`}
                      key={index}
                    >
                      <div className="history-transcript-label">
                        {isCandidate
                          ? "Your Answer"
                          : "Interviewer"}
                      </div>

                      <div className="history-transcript-content">
                        {message.content}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Interview history list
  return (
    <div className="interview-history-page">
      <div className="history-page-header">
        <div>
          <h1>Interview History</h1>

          <p>
            Review your previous interviews and track
            your progress.
          </p>
        </div>

        <div className="history-total">
          <span>{interviews.length}</span>
          <small>Interviews</small>
        </div>
      </div>

      {error && (
        <div className="history-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {interviews.length === 0 ? (
        <div className="history-empty">
          <div className="history-empty-icon">
            <Calendar size={32} />
          </div>

          <h2>No interviews yet</h2>

          <p>
            Your completed mock interviews will appear
            here.
          </p>
        </div>
      ) : (
        <div className="history-list">
          {interviews.map((interview) => (
            <button
              className="history-interview-card"
              key={interview.id}
              onClick={() =>
                handleSelectInterview(interview.id)
              }
              disabled={detailLoading}
            >
              <div className="history-card-main">
                <div className="history-card-icon">
                  <Target size={21} />
                </div>

                <div className="history-card-info">
                  <h3>{interview.role}</h3>

                  <p>
                    {interview.interview_type}
                    {" · "}
                    {interview.experience}
                  </p>

                  <div className="history-card-meta">
                    <Calendar size={14} />

                    <span>
                      {formatDate(interview.created_at)}
                    </span>

                    <span className="history-meta-divider">
                      ·
                    </span>

                    <span>{interview.duration} min</span>
                  </div>
                </div>
              </div>

              <div className="history-card-result">
                <div className="history-card-score">
                  {interview.overall_score !== null
                    ? `${interview.overall_score}/5`
                    : "--"}
                </div>

                {interview.recommendation && (
                  <span
                    className={`history-recommendation ${getRecommendationColor(
                      interview.recommendation
                    )}`}
                  >
                    {interview.recommendation}
                  </span>
                )}
              </div>

              <ChevronRight
                size={20}
                className="history-card-chevron"
              />
            </button>
          ))}
        </div>
      )}

      {detailLoading && (
        <div className="history-loading-overlay">
          <Loader2 size={24} className="spin" />
          <span>Loading report...</span>
        </div>
      )}
    </div>
  );
}
function addTextSection(
  doc: jsPDF,
  title: string,
  items: string[],
  startY: number,
  margin: number,
  pageWidth: number
): number {
  let y = startY;

  const pageHeight = doc.internal.pageSize.getHeight();

  // Avoid starting a section too close to the bottom
  if (y > pageHeight - 35) {
    doc.addPage();
    y = 20;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(35, 35, 45);

  doc.text(title, margin, y);

  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 80);

  items.forEach((item) => {
    const lines = doc.splitTextToSize(
      `• ${item}`,
      pageWidth - margin * 2 - 5
    );

    if (y + lines.length * 5 > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }

    doc.text(lines, margin + 2, y);

    y += lines.length * 5 + 3;
  });

  return y + 5;
}