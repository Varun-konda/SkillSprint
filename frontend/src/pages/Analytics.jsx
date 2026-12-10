
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";

import { useState, useEffect } from "react";
import { apiRequest } from "../services/api";

function Analytics() {
  const [quizResults, setQuizResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchQuizResults() {
      try {
        const data = await apiRequest("/api/quiz-results");
        setQuizResults(data.results || []);
      } catch (error) {
        setError(error.message || "Unable to load analytics.");
      } finally {
        setLoading(false);
      }
    }

    fetchQuizResults();
  }, []);

  const totalQuizzes = quizResults.length;

  const totalQuestions = quizResults.reduce(
    (total, result) => total + result.attemptedQuestions,
    0
  );

  const totalCorrect = quizResults.reduce(
    (total, result) => total + result.correctAnswers,
    0
  );

  const topicPerformance = {};

  quizResults.forEach((result) => {
    if (!Array.isArray(result.topicResults)) return;

    result.topicResults.forEach((data) => {
      const topic = data.topic;

      if (!topicPerformance[topic]) {
        topicPerformance[topic] = {
          total: 0,
          correct: 0
        };
      }

      topicPerformance[topic].total += data.totalQuestions;
      topicPerformance[topic].correct += data.correctAnswers;
    });
  });

  const topicStats = Object.entries(topicPerformance).map(
    ([topic, data]) => ({
      topic,
      percentage:
        data.total > 0
          ? Math.round((data.correct / data.total) * 100)
          : 0
    })
  );

  const pieData = [
    {
      name: "Correct",
      value: totalCorrect
    },
    {
      name: "Incorrect",
      value: Math.max(0, totalQuestions - totalCorrect)
    }
  ];

  const COLORS = ["#4f46e5", "#e2e8f0"];

  const chronologicalResults = [...quizResults].reverse();

  const quizTrend = chronologicalResults.map((result, index) => ({
    attempt: `Quiz ${index + 1}`,
    score: Math.round(
      (result.score / result.totalQuestions) * 100
    )
  }));

  const recentResults = quizResults.slice(0, 5);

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

  const accuracy =
    totalQuestions > 0
      ? Math.round((totalCorrect / totalQuestions) * 100)
      : 0;

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Learning Analytics</h1>
          <p>Track your progress and identify areas for improvement.</p>
        </div>
      </header>

      {loading ? (
        <p>Loading your analytics...</p>
      ) : error ? (
        <p className="auth-error">{error}</p>
      ) : (
        <>
          <section className="stats-container">
            <div className="stat-card">
              <h3>Quizzes Completed</h3>
              <h2>{totalQuizzes}</h2>
            </div>

            <div className="stat-card">
              <h3>Average Score</h3>
              <h2>{averageScore}%</h2>
            </div>

            <div className="stat-card">
              <h3>Questions Attempted</h3>
              <h2>{totalQuestions}</h2>
            </div>

            <div className="stat-card">
              <h3>Accuracy</h3>
              <h2>{accuracy}%</h2>
            </div>
          </section>

          <section className="analytics-section">
            <h2>Topic-wise Performance</h2>

            {topicStats.length > 0 ? (
              topicStats.map((item) => (
                <div className="topic-card" key={item.topic}>
                  <div className="topic-info">
                    <h3>{item.topic}</h3>
                    <span>{item.percentage}%</span>
                  </div>

                  <div className="topic-progress">
                    <div
                      className="topic-progress-fill"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p>No topic performance data available yet. Complete a quiz first!</p>
            )}
          </section>

          <section className="chart-section">
            <h2>Topic Performance Overview</h2>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topicStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="topic" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar
                    dataKey="percentage"
                    fill="#4f46e5"
                    name="Accuracy"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="chart-section">
            <h2>Correct vs Incorrect Answers</h2>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="chart-section">
            <h2>Quiz Performance Trend</h2>

            <div className="chart-container">
              {quizTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={quizTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="attempt" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />

                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#4f46e5"
                      strokeWidth={3}
                      dot={{ r: 5 }}
                      name="Quiz Score"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p>Complete a quiz to view your performance trend.</p>
              )}
            </div>
          </section>

          <section className="chart-section">
            <h2>Recent Quiz History</h2>

            {recentResults.length > 0 ? (
              <div className="history-list">
                {recentResults.map((result, index) => (
                  <div className="history-item" key={result.id}>
                    <div>
                      <h3>Quiz Attempt {totalQuizzes - index}</h3>
                      <p>
                        {new Date(result.date).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="history-score">
                      <h3>
                        {Math.round(
                          (result.score / result.totalQuestions) * 100
                        )}%
                      </h3>

                      <p>
                        {result.correctAnswers} / {result.attemptedQuestions} attempted correctly
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No quiz history available yet.</p>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default Analytics;
