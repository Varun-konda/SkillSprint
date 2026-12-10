
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [quizResults, setQuizResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchQuizResults() {
      try {
        const data = await apiRequest("/api/quiz-results");
        setQuizResults(data.results || []);
      } catch (error) {
        setError(error.message || "Unable to load quiz activity.");
      } finally {
        setLoading(false);
      }
    }

    fetchQuizResults();
  }, []);

  const totalQuizzes = quizResults.length;

  const averageScore =
    totalQuizzes > 0
      ? Math.round(
          quizResults.reduce(
            (total, result) =>
              total +
              (result.score / result.totalQuestions) * 100,
            0
          ) / totalQuizzes
        )
      : 0;

  const questionsPracticed = quizResults.reduce(
    (total, result) =>
      total + (result.attemptedQuestions || 0),
    0
  );

  const activityDays = [
    ...new Set(
      quizResults.map((result) => {
        const date = new Date(result.date);

        return Date.UTC(
          date.getFullYear(),
          date.getMonth(),
          date.getDate()
        );
      })
    )
  ].sort((a, b) => b - a);

  const today = new Date();

  const todayKey = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const oneDay = 24 * 60 * 60 * 1000;

  let expectedDay =
    activityDays[0] === todayKey
      ? todayKey
      : todayKey - oneDay;

  let studyStreak = 0;

  for (const day of activityDays) {
    if (day === expectedDay) {
      studyStreak++;
      expectedDay -= oneDay;
    } else if (day < expectedDay) {
      break;
    }
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Welcome to SkillSprint!</h1>
          <p>Track your learning and improve your interview skills.</p>
        </div>

        <button onClick={() => navigate("/quiz")}>
          Start Practice
        </button>
      </header>

      {loading ? (
        <p>Loading your dashboard...</p>
      ) : error ? (
        <p className="auth-error">{error}</p>
      ) : (
        <>
          <section className="stats-container">
            <div className="stat-card">
              <h3>Total Quizzes</h3>
              <h2>{totalQuizzes}</h2>
            </div>

            <div className="stat-card">
              <h3>Average Score</h3>
              <h2>{averageScore}%</h2>
            </div>

            <div className="stat-card">
              <h3>Questions Practiced</h3>
              <h2>{questionsPracticed}</h2>
            </div>

            <div className="stat-card">
              <h3>Study Streak</h3>
              <h2>{studyStreak} Days</h2>
            </div>
          </section>

          <section className="recent-activity">
            <h2>Recent Activity</h2>

            {quizResults.length === 0 ? (
              <p>No quiz activity yet. Start practicing!</p>
            ) : (
              quizResults.slice(0, 5).map((result) => (
                <div className="activity-card" key={result.id}>
                  <div>
                    <h3>Quiz Attempt</h3>
                    <p>
                      {new Date(result.date).toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <strong>
                      {Math.round(
                        (result.score / result.totalQuestions) * 100
                      )}%
                    </strong>
                    <p>
                      {result.correctAnswers} / {result.totalQuestions} correct
                    </p>
                  </div>
                </div>
              ))
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default Dashboard;
