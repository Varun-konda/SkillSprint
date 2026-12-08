
import { useState, useEffect } from "react";

function Profile() {
    const [profile, setProfile] = useState(() => {
        const savedProfile = localStorage.getItem("userProfile");

        return savedProfile
        ? JSON.parse(savedProfile)
        : {
            name: "",
            email: "",
            role: "Frontend Developer",
            preferredTopic: "React",
            preferredDifficulty: "Medium"
            };
    });

    const [isEditing, setIsEditing] = useState(false);

    const [quizResults, setQuizResults] = useState([]);

    useEffect(() => {
    const savedResults = JSON.parse(
        localStorage.getItem("quizResults") || "[]"
    );

    setQuizResults(savedResults);
    }, []);

    const userResults = profile.email
    ? quizResults.filter(
        (result) =>
            result.userEmail?.toLowerCase() ===
            profile.email.trim().toLowerCase()
        )
    : [];

    const totalQuizzes = userResults.length;

    const averageScore =
    totalQuizzes > 0
        ? Math.round(
            userResults.reduce(
            (total, result) =>
                total +
                (result.score / result.totalQuestions) * 100,
            0
            ) / totalQuizzes
        )
        : 0;

    const questionsPracticed = userResults.reduce(
    (total, result) =>
        total + (result.attemptedQuestions || 0),
    0
    );

    const topicPerformance = {};

        userResults.forEach((result) => {
        Object.entries(result.topicResults || {}).forEach(
            ([topic, data]) => {
            if (!topicPerformance[topic]) {
                topicPerformance[topic] = {
                total: 0,
                correct: 0
                };
            }

            topicPerformance[topic].total += data.total;
            topicPerformance[topic].correct += data.correct;
            }
        );
        });

    function handleChange(event) {
        const { name, value } = event.target;

        setProfile((previous) => ({
        ...previous,
        [name]: value
        }));
    }

    function handleSave(event) {
        event.preventDefault();

        localStorage.setItem(
        "userProfile",
        JSON.stringify(profile)
        );

        setIsEditing(false);
        alert("Profile updated successfully!");
    }

    return (
        <main className="dashboard">
            <header className="dashboard-header">
                <div>
                <h1>My Profile</h1>
                <p>Manage your learning profile and preferences.</p>
                </div>
            </header>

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
                    disabled={!isEditing}
                    required
                    />
                </div>

                <div className="form-group">
                    <label>Email Address</label>
                    <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                    />
                </div>

                <div className="form-group">
                    <label>Career Role</label>
                    <select
                    name="role"
                    value={profile.role}
                    onChange={handleChange}
                    disabled={!isEditing}
                    >
                    <option>Frontend Developer</option>
                    <option>Backend Developer</option>
                    <option>Full Stack Developer</option>
                    <option>Python Developer</option>
                    <option>Data Analyst</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Preferred Topic</label>
                    <input
                    type="text"
                    name="preferredTopic"
                    value={profile.preferredTopic}
                    onChange={handleChange}
                    disabled={!isEditing}
                    />
                </div>

                <div className="form-group">
                    <label>Preferred Difficulty</label>
                    <select
                    name="preferredDifficulty"
                    value={profile.preferredDifficulty}
                    onChange={handleChange}
                    disabled={!isEditing}
                    >
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                    </select>
                </div>

                {isEditing ? (
                    <>
                    <button type="submit">Save Profile</button>
                    <button
                        type="button"
                        onClick={() => {
                        const savedProfile = JSON.parse(
                            localStorage.getItem("userProfile") ||
                            "null"
                        );

                        setProfile(
                            savedProfile || {
                            name: "",
                            email: "",
                            role: "Frontend Developer",
                            preferredTopic: "React",
                            preferredDifficulty: "Medium"
                            }
                        );

                        setIsEditing(false);
                        }}
                    >
                        Cancel
                    </button>
                    </>
                ) : (
                    <button
                    type="button"
                    onClick={() => setIsEditing(true)}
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

                {userResults.length === 0 ? (
                    <div className="empty-history">
                    <h3>No Quiz History Yet</h3>
                    <p>
                        Complete a quiz to see your performance here.
                    </p>
                    </div>
                ) : (
                    <div className="history-list">
                    {[...userResults]
                        .sort(
                        (a, b) =>
                            new Date(b.date) - new Date(a.date)
                        )
                        .map((result, index) => {
                        const percentage = Math.round(
                            (result.score / result.totalQuestions) * 100
                        );

                        return (
                            <div className="history-card" key={result.date + index}>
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
                        const accuracy = Math.round(
                        (data.correct / data.total) * 100
                        );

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
