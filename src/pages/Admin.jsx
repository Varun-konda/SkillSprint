import { useState, useEffect } from "react";

function Admin() {
    const [questions, setQuestions] = useState(() => {
      const savedQuestions = localStorage.getItem("adminQuestions");

      return savedQuestions ? JSON.parse(savedQuestions) : [];
    });


    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [topicFilter, setTopicFilter] = useState("All");
    const [difficultyFilter, setDifficultyFilter] = useState("All");


    useEffect(() => {
      localStorage.setItem(
        "adminQuestions",
        JSON.stringify(questions)
      );
    }, [questions]);

    const [formData, setFormData] = useState({
    question: "",
    option1: "",
    option2: "",
    option3: "",
    option4: "",
    answer: "",
    explanation: "",
    topic: "React",
    difficulty: "Easy"
    });


    function handleSubmit(event) {
      event.preventDefault();

      const duplicateQuestion = questions.some(
        (question) =>
          question.question.trim().toLowerCase() ===
            formData.question.trim().toLowerCase() &&
          question.id !== editingId
      );

      if (duplicateQuestion) {
        alert("This question already exists.");
        return;
      }

      if (
        !formData.question.trim() ||
        !formData.option1.trim() ||
        !formData.option2.trim() ||
        !formData.option3.trim() ||
        !formData.option4.trim() ||
        !formData.answer
      ) {
        alert("Please fill in all fields before submitting.");
        return;
      }

      const newQuestion = {
        id: Date.now(),
        question: formData.question,
        options: [
          formData.option1,
          formData.option2,
          formData.option3,
          formData.option4
        ],
        answer: formData.answer,
        explanation: formData.explanation,
        topic: formData.topic,
        difficulty: formData.difficulty
      };

      if (editingId !== null) {
        setQuestions((previousQuestions) =>
          previousQuestions.map((question) =>
            question.id === editingId
              ? { ...newQuestion, id: editingId }
              : question
          )
        );
      } else {
        setQuestions((previousQuestions) => [
          ...previousQuestions,
          newQuestion
        ]);
      }

      setFormData({
        question: "",
        option1: "",
        option2: "",
        option3: "",
        option4: "",
        answer: "",
        explanation: "",
        topic: "React",
        difficulty: "Easy"
      });

      setEditingId(null);

      console.log("New Question:", newQuestion);
    }

    function handleDelete(questionId) {
      const updatedQuestions = questions.filter(
        (question) => question.id !== questionId
      );

      setQuestions(updatedQuestions);
    }

    function handleEdit(question) {
      setEditingId(question.id);

      setFormData({
        question: question.question,
        option1: question.options[0],
        option2: question.options[1],
        option3: question.options[2],
        option4: question.options[3],
        answer: question.answer,
        explanation: question.explanation || "",
        topic: question.topic,
        difficulty: question.difficulty
      });
    }

    function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
        ...previousData,
        [name]: value
    }));
    }

    const filteredQuestions = questions.filter((question) => {
      const searchMatch = question.question
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const topicMatch =
        topicFilter === "All" || question.topic === topicFilter;

      const difficultyMatch =
        difficultyFilter === "All" ||
        question.difficulty === difficultyFilter;

      return searchMatch && topicMatch && difficultyMatch;
    });

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Admin Panel</h1>
          <p>Manage quiz questions and learning content.</p>
        </div>
      </header>

      
    <section className="admin-form-container">
        <h2>Add New Question</h2>

        <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Question</label>
              <input
              type="text"
              name="question"
              placeholder="Enter your question"
              value={formData.question}
              onChange={handleChange}
            />
            </div>

            <div className="form-group">
              <label>Explanation</label>
              <textarea
                name="explanation"
                placeholder="Explain why this answer is correct"
                value={formData.explanation}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Option 1</label>
              <input
              type="text"
              name="option1"
              placeholder="Enter option 1"
              value={formData.option1}
              onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Option 2</label>
              <input
              type="text"
              name="option2"
              placeholder="Enter option 2"
              value={formData.option2}
              onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Option 3</label>
              <input
              type="text"
              name="option3"
              placeholder="Enter option 3"
              value={formData.option3}
              onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Option 4</label>
              <input
              type="text"
              name="option4"
              placeholder="Enter option 4"
              value={formData.option4}
              onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Correct Answer</label>
              <select
                name="answer"
                value={formData.answer}
                onChange={handleChange}
              >
                <option value="">Select correct answer</option>
                <option value={formData.option1}>Option 1</option>
                <option value={formData.option2}>Option 2</option>
                <option value={formData.option3}>Option 3</option>
                <option value={formData.option4}>Option 4</option>
              </select>
            </div>

            <div className="form-group">
              <label>Topic</label>
              <input
                type="text"
                name="topic"
                placeholder="Enter topic (React, Python, etc.)"
                value={formData.topic}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Difficulty</label>
              <select
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <button type="submit">
              {editingId !== null ? "Update Question" : "Add Question"}
            </button>
        </form>
    </section>


    <section className="admin-questions">
      <h2>Manage Questions</h2>

      <input
        type="text"
        placeholder="Search questions..."
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />

      <select
        value={topicFilter}
        onChange={(event) => setTopicFilter(event.target.value)}
      >
        <option value="All">All Topics</option>
        {[...new Set(questions.map((q) => q.topic))].map((topic) => (
          <option key={topic} value={topic}>{topic}</option>
        ))}
      </select>

      <select
        value={difficultyFilter}
        onChange={(event) => setDifficultyFilter(event.target.value)}
      >
        <option value="All">All Difficulties</option>
        {[...new Set(questions.map((q) => q.difficulty).filter(Boolean))].map((difficulty) => (
          <option key={difficulty} value={difficulty}>{difficulty}</option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => {
          setSearchTerm("");
          setTopicFilter("All");
          setDifficultyFilter("All");
        }}
      >
        Clear Filters
      </button>

      {filteredQuestions.length === 0 ? (
        <p>
          {questions.length === 0
            ? "No questions added yet."
            : "No questions match your filters."}
        </p>
      ) : (
        filteredQuestions.map((question, index) => (
          <div className="admin-question-card" key={question.id}>
            <h3>
              {index + 1}. {question.question}
            </h3>

            <p>Topic: {question.topic}</p>
            <p>Difficulty: {question.difficulty}</p>
            <p>Correct Answer: {question.answer}</p>
            <p>
              Explanation: {question.explanation || "No explanation provided."}
            </p>
            <button
              onClick={() => handleEdit(question)}
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(question.id)}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </section>


    </main>
  );
}

export default Admin;
