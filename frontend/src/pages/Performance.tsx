
import { useEffect, useState } from "react";
import {
  Loader2,
  TrendingUp,
  Trophy,
  Target,
  BarChart3,
  AlertCircle,
  Lightbulb,
} from "lucide-react";

import {
  getInterviewHistory,
  getInterviewDetails,
  type InterviewHistoryItem,
  type InterviewDetail,
} from "../services/api";

interface SkillData {
  skill: string;
  totalScore: number;
  count: number;
  average: number;
}

export default function Performance() {
  const [interviews, setInterviews] = useState<InterviewHistoryItem[]>([]);
  const [details, setDetails] = useState<InterviewDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetchPerformanceData();
  }, []);

  const fetchPerformanceData = async () => {
    try {
      setLoading(true);
      setError("");

      const history = await getInterviewHistory();

      setInterviews(history);

      const completedInterviews = history.filter(
        (interview) => interview.status === "completed"
      );

      const detailResults = await Promise.allSettled(
        completedInterviews.map((interview) =>
          getInterviewDetails(interview.id)
        )
      );

      const successfulDetails: InterviewDetail[] = [];

detailResults.forEach((result) => {
  if (result.status === "fulfilled") {
    successfulDetails.push(result.value);
  }
});

      setDetails(successfulDetails);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load performance data"
      );
    } finally {
      setLoading(false);
    }
  };

  const completedInterviews = interviews.filter(
    (interview) => interview.status === "completed"
  );

  const scoredInterviews = completedInterviews.filter(
    (interview) => interview.overall_score !== null
  );

  const scores = scoredInterviews.map(
    (interview) => interview.overall_score as number
  );

  const averageScore =
    scores.length > 0
      ? scores.reduce((total, score) => total + score, 0) /
        scores.length
      : 0;

  const bestScore =
    scores.length > 0 ? Math.max(...scores) : 0;

  const sortedInterviews = [...scoredInterviews].sort(
  (a, b) =>
    new Date(a.created_at ?? "").getTime() -
    new Date(b.created_at ?? "").getTime()
);

  const latestScore =
    sortedInterviews.length > 0
      ? sortedInterviews[sortedInterviews.length - 1]
          .overall_score
      : null;

  // Recommendation distribution
  const recommendationCounts: Record<string, number> = {};

  completedInterviews.forEach((interview) => {
    if (interview.recommendation) {
      recommendationCounts[interview.recommendation] =
        (recommendationCounts[interview.recommendation] || 0) +
        1;
    }
  });

  // Aggregate skill scores from interview reports
  const skillMap: Record<string, SkillData> = {};

  details.forEach((interview) => {
    const skillAssessments =
      interview.evaluation_report?.final_report
          ?.skill_assessments ?? [];

    skillAssessments.forEach((assessment) => {
      if (!skillMap[assessment.skill]) {
        skillMap[assessment.skill] = {
          skill: assessment.skill,
          totalScore: 0,
          count: 0,
          average: 0,
        };
      }

      skillMap[assessment.skill].totalScore +=
        assessment.score;

      skillMap[assessment.skill].count += 1;
    });
  });

  const skillScores = Object.values(skillMap).map((skill) => ({
    ...skill,
    average: skill.totalScore / skill.count,
  }));

  const strongestSkills = [...skillScores]
    .sort((a, b) => b.average - a.average)
    .slice(0, 5);

  const weakestSkills = [...skillScores]
    .sort((a, b) => a.average - b.average)
    .slice(0, 5);

  // Performance insights
const previousScore =
  sortedInterviews.length >= 2
    ? sortedInterviews[sortedInterviews.length - 2]
        .overall_score
    : null;

const scoreImprovement =
  latestScore !== null && previousScore !== null
    ? latestScore - previousScore
    : null;

const performanceTrend =
  scoreImprovement === null
    ? "insufficient-data"
    : scoreImprovement > 0
      ? "improving"
      : scoreImprovement < 0
        ? "declining"
        : "stable";

const strongestSkill = strongestSkills[0] ?? null;
const weakestSkill = weakestSkills[0] ?? null;

const getPracticeRecommendation = (skill: string) => {
  const normalizedSkill = skill.toLowerCase();

  if (normalizedSkill.includes("communication")) {
    return "Practice explaining technical concepts clearly and concisely using structured answers.";
  }

  if (
    normalizedSkill.includes("system design") ||
    normalizedSkill.includes("architecture")
  ) {
    return "Practice designing scalable systems and explaining trade-offs involving databases, caching, APIs, and scalability.";
  }

  if (
    normalizedSkill.includes("python") ||
    normalizedSkill.includes("programming") ||
    normalizedSkill.includes("coding")
  ) {
    return "Practice coding problems, Python fundamentals, debugging, and explaining your code's complexity.";
  }

  if (
    normalizedSkill.includes("problem") ||
    normalizedSkill.includes("analytical")
  ) {
    return "Practice breaking complex problems into smaller steps and explaining your approach before solving them.";
  }

  if (
    normalizedSkill.includes("technical") ||
    normalizedSkill.includes("knowledge")
  ) {
    return "Review core technical concepts and practice explaining them with real-world examples.";
  }

  return `Focus on strengthening ${skill} through targeted practice and explaining concepts with practical examples.`;
};

  const getScoreColor = (score: number) => {
    if (score >= 4) return "performance-score-high";
    if (score >= 3) return "performance-score-medium";
    return "performance-score-low";
  };

  const getRecommendationClass = (recommendation: string) => {
    return recommendation
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  const formatDate = (dateString: string | null) => {
  if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  if (loading) {
    return (
      <div className="performance-loading">
        <Loader2 size={28} className="spin" />
        <p>Analyzing your interview performance...</p>
      </div>
    );
  }

  return (
    <div className="performance-page">
      <div className="performance-header">
        <div>
          <h1>Performance</h1>
          <p>
            Track your progress and identify areas for
            improvement across your interviews.
          </p>
        </div>

        <div className="performance-header-icon">
          <BarChart3 size={28} />
        </div>
      </div>

      {error && (
        <div className="performance-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {completedInterviews.length === 0 ? (
        <div className="performance-empty">
          <div className="performance-empty-icon">
            <TrendingUp size={32} />
          </div>

          <h2>No performance data yet</h2>

          <p>
            Complete your first mock interview to start
            tracking your performance.
          </p>
        </div>
      ) : (
        <>
          {/* Overview Stats */}
          <div className="performance-stats-grid">
            <div className="performance-stat-card">
              <div className="performance-stat-icon">
                <Target size={21} />
              </div>

              <div className="performance-stat-content">
                <span>Total Interviews</span>
                <strong>{completedInterviews.length}</strong>
              </div>
            </div>

            <div className="performance-stat-card">
              <div className="performance-stat-icon">
                <BarChart3 size={21} />
              </div>

              <div className="performance-stat-content">
                <span>Average Score</span>
                <strong>
                  {scores.length > 0
                    ? averageScore.toFixed(2)
                    : "--"}
                  <small>/5</small>
                </strong>
              </div>
            </div>

            <div className="performance-stat-card">
              <div className="performance-stat-icon">
                <Trophy size={21} />
              </div>

              <div className="performance-stat-content">
                <span>Best Score</span>
                <strong>
                  {scores.length > 0
                    ? bestScore.toFixed(1)
                    : "--"}
                  <small>/5</small>
                </strong>
              </div>
            </div>

            <div className="performance-stat-card">
              <div className="performance-stat-icon">
                <TrendingUp size={21} />
              </div>

              <div className="performance-stat-content">
                <span>Latest Score</span>
                <strong>
                  {latestScore !== null
                    ? latestScore.toFixed(1)
                    : "--"}
                  <small>/5</small>
                </strong>
              </div>
            </div>
          </div>

          {/* Performance Insights */}
<div className="performance-insights-section">
  <div className="performance-section-header">
    <div>
      <h2>Performance Insights</h2>
      <p>Personalized insights based on your interview results</p>
    </div>
  </div>

  <div className="performance-insights-grid">
    {/* Score Trend */}
    <div className="performance-insight-card">
      <div className="performance-insight-icon">
        <TrendingUp size={20} />
      </div>

      <div className="performance-insight-content">
        <span>Performance Trend</span>

        {performanceTrend === "improving" && (
          <>
            <strong className="performance-insight-positive">
              Improving 📈
            </strong>
            <p>
              Your latest score increased by{" "}
              {scoreImprovement?.toFixed(1)} points compared
              to your previous interview.
            </p>
          </>
        )}

        {performanceTrend === "declining" && (
          <>
            <strong className="performance-insight-negative">
              Needs Attention
            </strong>
            <p>
              Your latest score decreased by{" "}
              {Math.abs(scoreImprovement ?? 0).toFixed(1)}{" "}
              points. Review your previous feedback and focus
              on weaker areas.
            </p>
          </>
        )}

        {performanceTrend === "stable" && (
          <>
            <strong>Consistent</strong>
            <p>
              Your latest score is similar to your previous
              interview. Continue practicing to improve.
            </p>
          </>
        )}

        {performanceTrend === "insufficient-data" && (
          <>
            <strong>Not enough data</strong>
            <p>
              Complete at least two scored interviews to
              track your performance trend.
            </p>
          </>
        )}
      </div>
    </div>

    {/* Strongest Skill */}
    <div className="performance-insight-card">
      <div className="performance-insight-icon">
        <Trophy size={20} />
      </div>

      <div className="performance-insight-content">
        <span>Strongest Skill</span>

        {strongestSkill ? (
          <>
            <strong>{strongestSkill.skill}</strong>
            <p>
              Average score: {strongestSkill.average.toFixed(1)}/5.
              Continue leveraging this strength in your interviews.
            </p>
          </>
        ) : (
          <>
            <strong>Not available</strong>
            <p>
              Skill insights will appear after your interviews
              are evaluated.
            </p>
          </>
        )}
      </div>
    </div>

    {/* Focus Area */}
    <div className="performance-insight-card">
      <div className="performance-insight-icon">
        <Target size={20} />
      </div>

      <div className="performance-insight-content">
        <span>Focus Area</span>

        {weakestSkill ? (
          <>
            <strong>{weakestSkill.skill}</strong>
            <p>
              Average score: {weakestSkill.average.toFixed(1)}/5.
              This is your highest-priority area for improvement.
            </p>
          </>
        ) : (
          <>
            <strong>Not available</strong>
            <p>
              Complete evaluated interviews to identify
              improvement areas.
            </p>
          </>
        )}
      </div>
    </div>

    {/* Practice Recommendation */}
    <div className="performance-insight-card">
      <div className="performance-insight-icon">
        <Lightbulb size={20} />
      </div>

      <div className="performance-insight-content">
        <span>Recommended Practice</span>

        {weakestSkill ? (
          <>
            <strong>Improve {weakestSkill.skill}</strong>
            <p>
              {getPracticeRecommendation(weakestSkill.skill)}
            </p>
          </>
        ) : (
          <>
            <strong>Keep practicing</strong>
            <p>
              Complete more interviews to receive personalized
              practice recommendations.
            </p>
          </>
        )}
      </div>
    </div>
  </div>
</div>

          {/* Score Progression */}
          <div className="performance-section">
            <div className="performance-section-header">
              <div>
                <h2>Score Progression</h2>
                <p>
                  Your scores across completed interviews
                </p>
              </div>
            </div>

            {sortedInterviews.length === 0 ? (
              <p>No scored interviews available yet.</p>
            ) : (
              <div className="performance-score-chart">
                {sortedInterviews.map((interview, index) => {
                  const score =
                    interview.overall_score ?? 0;

                  return (
                    <div
                      className="performance-chart-item"
                      key={interview.id}
                    >
                      <div className="performance-chart-score">
                        {score.toFixed(1)}
                      </div>

                      <div className="performance-chart-bar-container">
                        <div
                          className={`performance-chart-bar ${getScoreColor(
                            score
                          )}`}
                          style={{
                            height: `${(score / 5) * 100}%`,
                          }}
                        />
                      </div>

                      <div className="performance-chart-label">
                        <span>
                          Interview {index + 1}
                        </span>

                        <small>
                          {formatDate(interview.created_at)}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Skill Analysis */}
          <div className="performance-skills-grid">
            <div className="performance-section">
              <div className="performance-section-header">
                <div>
                  <h2>Strongest Skills</h2>
                  <p>Your highest-rated areas</p>
                </div>
              </div>

              {strongestSkills.length === 0 ? (
                <p>
                  Skill assessments will appear after
                  interviews are evaluated.
                </p>
              ) : (
                <div className="performance-skill-list">
                  {strongestSkills.map((skill) => (
                    <div
                      className="performance-skill-item"
                      key={skill.skill}
                    >
                      <div className="performance-skill-header">
                        <span>{skill.skill}</span>

                        <strong>
                          {skill.average.toFixed(1)}/5
                        </strong>
                      </div>

                      <div className="performance-skill-bar">
                        <div
                          className="performance-skill-fill performance-skill-strong"
                          style={{
                            width: `${
                              (skill.average / 5) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="performance-section">
              <div className="performance-section-header">
                <div>
                  <h2>Areas to Improve</h2>
                  <p>Skills to focus on next</p>
                </div>
              </div>

              {weakestSkills.length === 0 ? (
                <p>
                  Skill assessments will appear after
                  interviews are evaluated.
                </p>
              ) : (
                <div className="performance-skill-list">
                  {weakestSkills.map((skill) => (
                    <div
                      className="performance-skill-item"
                      key={skill.skill}
                    >
                      <div className="performance-skill-header">
                        <span>{skill.skill}</span>

                        <strong>
                          {skill.average.toFixed(1)}/5
                        </strong>
                      </div>

                      <div className="performance-skill-bar">
                        <div
                          className="performance-skill-fill performance-skill-weak"
                          style={{
                            width: `${
                              (skill.average / 5) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recommendation Breakdown */}
          <div className="performance-section">
            <div className="performance-section-header">
              <div>
                <h2>Interview Recommendations</h2>
                <p>
                  How your interviews have been evaluated
                </p>
              </div>
            </div>

            {Object.keys(recommendationCounts).length === 0 ? (
              <p>No recommendation data available.</p>
            ) : (
              <div className="performance-recommendations">
                {Object.entries(recommendationCounts).map(
                  ([recommendation, count]) => {
                    const percentage =
                      (count / completedInterviews.length) *
                      100;

                    return (
                      <div
                        className="performance-recommendation-item"
                        key={recommendation}
                      >
                        <div className="performance-recommendation-header">
                          <span
                            className={`performance-recommendation-badge ${getRecommendationClass(
                              recommendation
                            )}`}
                          >
                            {recommendation}
                          </span>

                          <strong>
                            {count} interview
                            {count !== 1 ? "s" : ""}
                          </strong>
                        </div>

                        <div className="performance-recommendation-bar">
                          <div
                            style={{
                              width: `${percentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
