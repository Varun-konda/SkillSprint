
import { useState, useEffect } from "react";

const defaultQuestions = [
  {
    topic: "React",
    difficulty: "Easy",
    question: "Which of the following is used to declare a React component?",
    options: [
      "HTML tag",
      "JavaScript function",
      "CSS class",
      "SQL query"
    ],
    answer: "JavaScript function",
    explanation:"React functional components are JavaScript functions that return JSX to describe the user interface."
  },
  {
    topic: "React",
    difficulty: "Easy",
    question: "Which React Hook is used to manage state?",
    options: [
      "useEffect",
      "useRef",
      "useState",
      "useMemo"
    ],
    answer: "useState",
    explanation:
      "useState is the React Hook used to create and update state in functional components."
  },
  {
    topic: "React",
    difficulty: "Easy",
    question: "Which method is used to render a list in React?",
    options: [
      "filter()",
      "map()",
      "reduce()",
      "find()"
    ],
    answer: "map()",
    explanation:
      "The map() method iterates over an array and returns a new array, making it useful for rendering lists in React."
  }
];

function Quiz() {

  const [questions, setQuestions] = useState(defaultQuestions);

  useEffect(() => {
    const savedQuestions = JSON.parse(
      localStorage.getItem("adminQuestions") || "[]"
    );

    setQuestions([...defaultQuestions, ...savedQuestions]);
  }, []);


  const [selectedTopic, setSelectedTopic] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [quizStarted, setQuizStarted] = useState(false);

  const filteredQuestions = questions.filter((question) => {
    const topicMatch =
      selectedTopic === "All" || question.topic === selectedTopic;

    const difficultyMatch =
      selectedDifficulty === "All" ||
      (question.difficulty || "Easy") === selectedDifficulty;

    return topicMatch && difficultyMatch;
  });

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  const question = filteredQuestions[currentQuestion];
  const answeredCount = Object.keys(selectedAnswers).length;

  useEffect(() => {
    if (!quizStarted || isSubmitted || timeLeft === 0) {
      if (quizStarted && timeLeft === 0 && !isSubmitted) {
      handleSubmit();
      }

      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, timeLeft, isSubmitted]);

  const score = filteredQuestions.filter(
    (question, index) =>
        selectedAnswers[index] === question.answer
    ).length;

  function handleAnswer(option) {
    setSelectedAnswers((previous) => ({
        ...previous,
        [currentQuestion]: option
    }));
  }

  
  function handleSubmit() {
    if (isSubmitted) return;

    const savedProfile = JSON.parse(
      localStorage.getItem("userProfile") || "null"
    );

    const userEmail = savedProfile?.email?.trim().toLowerCase() || "";

    const topicResults = {};

    filteredQuestions.forEach((question, index) => {
      const topic = question.topic;

      if (!topicResults[topic]) {
        topicResults[topic] = {
          total: 0,
          correct: 0
        };
      }

      topicResults[topic].total += 1;

      if (selectedAnswers[index] === question.answer) {
        topicResults[topic].correct += 1;
      }
    });

    const quizResult = {
      userEmail,
      topic:
        selectedTopic === "All"
          ? "All Topics"
          : selectedTopic,
      difficulty:
        selectedDifficulty === "All"
          ? "All Difficulties"
          : selectedDifficulty,
      score,
      totalQuestions: filteredQuestions.length,
      correctAnswers: score,
      attemptedQuestions: answeredCount,
      topicResults,
      date: new Date().toISOString()
    };

    const previousResults = JSON.parse(
      localStorage.getItem("quizResults") || "[]"
    );

    localStorage.setItem(
      "quizResults",
      JSON.stringify([...previousResults, quizResult])
    );

    setIsSubmitted(true);
  }

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  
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
            onChange={(event) => setSelectedTopic(event.target.value)}
          >
            <option value="All">All Topics</option>
            {[...new Set(questions.map((q) => q.topic))].map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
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
                questions.map((q) => q.difficulty).filter(Boolean)
              )].map((difficulty) => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
          </select>
        </div>

        <button
          className="next-btn"
          onClick={() => {
            if (filteredQuestions.length === 0) {
              alert("No questions available for this selection.");
              return;
            }

            setCurrentQuestion(0);
            setSelectedAnswers({});
            setIsSubmitted(false);
            setTimeLeft(60);
            setQuizStarted(true);
          }}
        >
          Start Quiz
        </button>
      </section>
    

        ): isSubmitted ? (
      <section className="quiz-container result-container">
        <h1>Quiz Completed!</h1>

        <h2>
          Your Score: {score} / {filteredQuestions.length}
        </h2>

        <p>
          Correct Answers: {score}
        </p>

        <p>
          Incorrect Answers: {filteredQuestions.length - score}
        </p>

        <p className="answered-count">
          Answered: {answeredCount} / {filteredQuestions.length}
        </p>

        <div className="answer-review">
          <h2>Answer Review</h2>

          
      {filteredQuestions.map((question, index) => {
        const isAnswered = selectedAnswers[index] !== undefined;

        const isCorrect =
          selectedAnswers[index] === question.answer;

        return (
          <div className="answer-review-card" key={index}>
            <h3>
              Question {index + 1}: {question.question}
            </h3>

            <p>
              Your Answer:{" "}
              {selectedAnswers[index] || "Not Answered"}
            </p>

            <p>
              Correct Answer: {question.answer}
            </p>

            <p>
              Explanation: {question.explanation || "No explanation provided."}
            </p>

            <strong
              className={
                !isAnswered
                  ? "unanswered"
                  : isCorrect
                  ? "correct"
                  : "incorrect"
              }
            >
              {!isAnswered
                ? "Not Answered"
                : isCorrect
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
            onClick={() => {
              setCurrentQuestion(0);
              setSelectedAnswers({});
              setIsSubmitted(false);
              setTimeLeft(60);
              setQuizStarted(true);
            }}
          >
          Retake Quiz
        </button>

          <button
            className="back-setup-btn"
            onClick={() => {
              setCurrentQuestion(0);
              setSelectedAnswers({});
              setIsSubmitted(false);
              setTimeLeft(60);
              setQuizStarted(false);
            }}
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
              {timeLeft === 0 ? "Time's up!" : `Time Left: ${formattedTime}`}
            </span>
          </div>

          <div className="progress-bar">
            <div
              className="progress"
              style={{
                width: `${((currentQuestion + 1) / filteredQuestions.length) * 100}%`
              }}
            ></div>
          </div>

          <p className="quiz-category">
            Topic: {question.topic} | Difficulty: {question.difficulty || "Easy"}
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
              disabled={currentQuestion === 0}
            >
              Previous
            </button>

            {currentQuestion === filteredQuestions.length - 1 ? (
              <button
                className="next-btn"
                onClick={() => {
                  const unanswered = filteredQuestions.length - answeredCount;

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
              >
                Submit Quiz
              </button>
            ) : (
              <button
                className="next-btn"
                onClick={() =>
                  setCurrentQuestion((previous) => previous + 1)
                }
                disabled={currentQuestion >= filteredQuestions.length - 1}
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
