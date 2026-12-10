
import { useState, useEffect, useRef } from "react";
import { apiRequest } from "../services/api";

function Quiz() {
  const [questions, setQuestions] = useState([]);

  const [selectedTopic, setSelectedTopic] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [quizStarted, setQuizStarted] = useState(false);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [savedScore, setSavedScore] = useState(0);
  const [reviewQuestions, setReviewQuestions] = useState([]);

  const savingRef = useRef(false);

  // Load questions from MySQL
  useEffect(() => {
    async function fetchQuestions() {
      try {
        const data = await apiRequest("/api/questions");
        setQuestions(data.questions || []);
      } catch (error) {
        setError(error.message || "Unable to load quiz questions.");
      } finally {
        setLoading(false);
      }
    }

    fetchQuestions();
  }, []);

  // Filter questions
  const filteredQuestions = questions.filter((question) => {
    const topicMatch =
      selectedTopic === "All" || question.topic === selectedTopic;

    const difficultyMatch =
      selectedDifficulty === "All" ||
      question.difficulty === selectedDifficulty;

    return topicMatch && difficultyMatch;
  });

  const question = filteredQuestions[currentQuestion];

  const answeredCount = Object.values(selectedAnswers).filter(
    (answer) => answer !== undefined && answer !== ""
  ).length;

  const score = isSubmitted
    ? savedScore
    : filteredQuestions.filter(
        (question, index) =>
          selectedAnswers[index] === question.answer
      ).length;

  function handleAnswer(option) {
    setSelectedAnswers((previous) => ({
      ...previous,
      [currentQuestion]: option
    }));
  }

  // Submit answers to backend for checking and saving
  async function handleSubmit() {
    if (isSubmitted || savingRef.current) return;

    if (filteredQuestions.length === 0) return;

    savingRef.current = true;
    setSaving(true);
    setSaveError("");

    const answers = filteredQuestions.map((question, index) => ({
      questionId: question.id,
      selectedAnswer: selectedAnswers[index] || ""
    }));

    const quizResult = {
      topic:
        selectedTopic === "All"
          ? "All Topics"
          : selectedTopic,

      difficulty:
        selectedDifficulty === "All"
          ? "All Difficulties"
          : selectedDifficulty,

      answers
    };

    try {
      const data = await apiRequest("/api/quiz-results", {
        method: "POST",
        body: JSON.stringify(quizResult)
      });

      setSavedScore(data.correctAnswers);
      setReviewQuestions(data.review || []);
      setIsSubmitted(true);

    } catch (error) {
      setSaveError(
        error.message || "Unable to save your quiz result."
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  // Timer reaches zero
  useEffect(() => {
    if (!quizStarted || isSubmitted || timeLeft !== 0) {
      return;
    }

    handleSubmit();
  }, [quizStarted, timeLeft, isSubmitted]);

  // Timer
  useEffect(() => {
    if (!quizStarted || isSubmitted || timeLeft === 0) {
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, isSubmitted, timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  function resetQuiz(startAgain) {
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setTimeLeft(60);
    setSaveError("");
    setSavedScore(0);
    setReviewQuestions([]);
    savingRef.current = false;
    setQuizStarted(startAgain);
  }

  // Loading and error screens
  if (loading) {
    return (
      <main className="dashboard">
        <p>Loading quiz questions...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="dashboard">
        <p className="auth-error">{error}</p>
      </main>
    );
  }

  if (questions.length === 0) {
    return (
      <main className="dashboard">
        <h1>No Questions Available</h1>
        <p>Please ask the Admin to add quiz questions.</p>
      </main>
    );
  }

  return (
    <main className="dashboard">

      {!quizStarted ? (
        <section className="quiz-container quiz-setup">
          <h1>Customize Your Quiz</h1>
          <p>Select your preferred topic and difficulty.</p>

          <div className="form-group">
            <label>Choose Topic</label>

            <select
              value={selectedTopic}
              onChange={(event) =>
                setSelectedTopic(event.target.value)
              }
            >
              <option value="All">All Topics</option>

              {[...new Set(questions.map((q) => q.topic))].map(
                (topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="form-group">
            <label>Choose Difficulty</label>

            <select
              value={selectedDifficulty}
              onChange={(event) =>
                setSelectedDifficulty(event.target.value)
              }
            >
              <option value="All">All Difficulties</option>

              {[...new Set(
                questions.map((q) => q.difficulty)
              )].map((difficulty) => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
            </select>
          </div>

          <p>
            Available Questions: {filteredQuestions.length}
          </p>

          <button
            className="next-btn"
            onClick={() => {
              if (filteredQuestions.length === 0) {
                alert("No questions available for this selection.");
                return;
              }

              resetQuiz(true);
            }}
          >
            Start Quiz
          </button>
        </section>

      ) : isSubmitted ? (
        <section className="quiz-container result-container">
          <h1>Quiz Completed!</h1>

          <h2>
            Your Score: {savedScore} / {filteredQuestions.length}
          </h2>

          <p>Correct Answers: {savedScore}</p>

          <p>
            Incorrect Answers: {filteredQuestions.length - savedScore}
          </p>

          <p className="answered-count">
            Answered: {answeredCount} / {filteredQuestions.length}
          </p>

          <div className="answer-review">
            <h2>Answer Review</h2>

            {reviewQuestions.map((question, index) => {
              const isAnswered = Boolean(question.selectedAnswer);

              return (
                <div className="answer-review-card" key={question.id}>
                  <h3>
                    Question {index + 1}: {question.question}
                  </h3>

                  <p>
                    Your Answer:{" "}
                    {question.selectedAnswer || "Not Answered"}
                  </p>

                  <p>
                    Correct Answer: {question.answer}
                  </p>

                  <p>
                    Explanation:{" "}
                    {question.explanation || "No explanation provided."}
                  </p>

                  <strong
                    className={
                      !isAnswered
                        ? "unanswered"
                        : question.isCorrect
                          ? "correct"
                          : "incorrect"
                    }
                  >
                    {!isAnswered
                      ? "Not Answered"
                      : question.isCorrect
                        ? "Correct"
                        : "Incorrect"}
                  </strong>
                </div>
              );
            })}
          </div>

          <div className="result-actions">
            <button
              className="retake-btn"
              onClick={() => resetQuiz(true)}
            >
              Retake Quiz
            </button>

            <button
              className="back-setup-btn"
              onClick={() => resetQuiz(false)}
            >
              Back to Quiz Setup
            </button>
          </div>
        </section>

      ) : (
        <>
          <header className="dashboard-header">
            <div>
              <h1>Practice Quiz</h1>
              <p>Test your knowledge and improve your skills.</p>
            </div>
          </header>

          <section className="quiz-container">
            <div className="quiz-info">
              <span>
                Question {currentQuestion + 1} of {filteredQuestions.length}
              </span>

              <span className={timeLeft <= 10 ? "timer warning" : "timer"}>
                {timeLeft === 0
                  ? "Time's up!"
                  : `Time Left: ${formattedTime}`}
              </span>
            </div>

            {saveError && (
              <div className="auth-error">
                {saveError}
                <p>Please try submitting your quiz again.</p>

                <button
                  className="next-btn"
                  onClick={handleSubmit}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Retry Saving Result"}
                </button>
              </div>
            )}

            <div className="progress-bar">
              <div
                className="progress"
                style={{
                  width: `${
                    ((currentQuestion + 1) / filteredQuestions.length) * 100
                  }%`
                }}
              ></div>
            </div>

            <p className="quiz-category">
              Topic: {question.topic} | Difficulty: {question.difficulty}
            </p>

            <h2>{question.question}</h2>

            <div className="options">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(option)}
                  className={
                    selectedAnswers[currentQuestion] === option
                      ? "selected"
                      : ""
                  }
                >
                  {option}
                </button>
              ))}
            </div>

            <div className="quiz-actions">
              <button
                className="previous-btn"
                onClick={() =>
                  setCurrentQuestion((previous) => previous - 1)
                }
                disabled={currentQuestion === 0 || saving}
              >
                Previous
              </button>

              {currentQuestion === filteredQuestions.length - 1 ? (
                <button
                  className="next-btn"
                  onClick={() => {
                    const unanswered =
                      filteredQuestions.length - answeredCount;

                    if (
                      unanswered > 0 &&
                      !window.confirm(
                        `You have ${unanswered} unanswered questions. Submit anyway?`
                      )
                    ) {
                      return;
                    }

                    handleSubmit();
                  }}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Submit Quiz"}
                </button>
              ) : (
                <button
                  className="next-btn"
                  onClick={() =>
                    setCurrentQuestion((previous) => previous + 1)
                  }
                  disabled={saving}
                >
                  Next Question
                </button>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default Quiz;
