
import { useState, useEffect } from "react";
import { apiRequest } from "../services/api";

function Profile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    role: "Student",
    preferred_topic: "React",
    preferred_difficulty: "Medium"
  });

  const [originalProfile, setOriginalProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [quizResults, setQuizResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfileData() {
      try {
        setLoading(true);
        setError("");

        const [userData, resultsData] = await Promise.all([
          apiRequest("/api/me"),
          apiRequest("/api/quiz-results")
        ]);

        const user = userData.user || userData;

        const profileData = {
          name: user.name || "",
          email: user.email || "",
          role: user.role || "Student",
          preferred_topic: user.preferred_topic || "React",
          preferred_difficulty: user.preferred_difficulty || "Medium"
        };

        setProfile(profileData);
        setOriginalProfile(profileData);
        setQuizResults(resultsData.results || []);
      } catch (err) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfileData();
  }, []);

  const totalQuizzes = quizResults.length;

  const averageScore =
    totalQuizzes > 0
      ? Math.round(
          quizResults.reduce(
            (total, result) =>
              total +
              (result.totalQuestions > 0
                ? (result.score / result.totalQuestions) * 100
                : 0),
            0
          ) / totalQuizzes
        )
      : 0;

  const questionsPracticed = quizResults.reduce(
    (total, result) => total + (result.attemptedQuestions || 0),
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

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!profile.name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const data = await apiRequest("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: profile.name,
          preferred_topic: profile.preferred_topic,
          preferred_difficulty: profile.preferred_difficulty
        })
      });

      const user = data.user || {};

      const updatedProfile = {
        name: user.name ?? profile.name,
        email: user.email ?? profile.email,
        role: user.role ?? profile.role,
        preferred_topic:
          user.preferred_topic ?? profile.preferred_topic,
        preferred_difficulty:
          user.preferred_difficulty ?? profile.preferred_difficulty
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);
      setIsEditing(false);

      alert(data.message || "Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setError("");
    setIsEditing(false);
  }

  if (loading) {
    return (
      <main className="dashboard">
        <p>Loading your profile...</p>
      </main>
    );
  }

  if (error && !originalProfile) {
    return (
      <main className="dashboard">
        <h1>My Profile</h1>
        <p className="auth-error">{error}</p>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your learning profile and preferences.</p>
        </div>
      </header>

      {error && <p className="auth-error">{error}</p>}

      <section className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {profile.name
              ? profile.name.charAt(0).toUpperCase()
              : "U"}
          </div>

          <div>
            <h2>{profile.name || "Your Name"}</h2>
            <p>{profile.role}</p>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              disabled={!isEditing || saving}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={profile.email}
              disabled
            />
          </div>

          <div className="form-group">
            <label>Account Role</label>
            <input
              type="text"
              value={profile.role}
              disabled
            />
          </div>

          <div className="form-group">
            <label>Preferred Topic</label>
            <input
              type="text"
              name="preferred_topic"
              value={profile.preferred_topic}
              onChange={handleChange}
              disabled={!isEditing || saving}
            />
          </div>

          <div className="form-group">
            <label>Preferred Difficulty</label>
            <select
              name="preferred_difficulty"
              value={profile.preferred_difficulty}
              onChange={handleChange}
              disabled={!isEditing || saving}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {isEditing ? (
            <>
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Profile"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setError("");
                setIsEditing(true);
              }}
            >
              Edit Profile
            </button>
          )}
        </form>
      </section>

      <section className="profile-stats">
        <div className="stat-card">
          <h3>Total Quizzes</h3>
          <p>{totalQuizzes}</p>
        </div>

        <div className="stat-card">
          <h3>Average Score</h3>
          <p>{averageScore}%</p>
        </div>

        <div className="stat-card">
          <h3>Questions Practiced</h3>
          <p>{questionsPracticed}</p>
        </div>
      </section>

      <section className="quiz-history">
        <h2>My Quiz History</h2>
        <p>Track your completed quizzes and learning progress.</p>

        {quizResults.length === 0 ? (
          <div className="empty-history">
            <h3>No Quiz History Yet</h3>
            <p>Complete a quiz to see your performance here.</p>
          </div>
        ) : (
          <div className="history-list">
            {quizResults.map((result) => {
              const percentage =
                result.totalQuestions > 0
                  ? Math.round(
                      (result.score / result.totalQuestions) * 100
                    )
                  : 0;

              return (
                <div className="history-card" key={result.id}>
                  <div>
                    <h3>{result.topic || "General Quiz"}</h3>
                    <p>
                      {result.difficulty || "Not specified"} Difficulty
                    </p>
                    <small>
                      {new Date(result.date).toLocaleString()}
                    </small>
                  </div>

                  <div className="history-score">
                    <h3>{percentage}%</h3>
                    <p>
                      {result.score} / {result.totalQuestions} correct
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="topic-performance">
        <h2>Topic-wise Performance</h2>
        <p>Understand how you're performing in each topic.</p>

        {Object.keys(topicPerformance).length === 0 ? (
          <div className="empty-history">
            <p>No topic performance available yet.</p>
          </div>
        ) : (
          <div className="topic-performance-list">
            {Object.entries(topicPerformance).map(([topic, data]) => {
              const accuracy =
                data.total > 0
                  ? Math.round((data.correct / data.total) * 100)
                  : 0;

              return (
                <div className="topic-performance-card" key={topic}>
                  <div className="topic-performance-header">
                    <h3>{topic}</h3>
                    <strong>{accuracy}%</strong>
                  </div>

                  <div className="topic-progress-bar">
                    <div
                      className="topic-progress"
                      style={{ width: `${accuracy}%` }}
                    ></div>
                  </div>

                  <p>
                    {data.correct} correct out of {data.total} questions
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default Profile;
