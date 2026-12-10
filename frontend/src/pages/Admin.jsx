
import { useState, useEffect } from "react";
import { apiRequest } from "../services/api";

function Admin() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [topicFilter, setTopicFilter] = useState("All");
  const [difficultyFilter, setDifficultyFilter] = useState("All");

  const emptyForm = {
    question: "",
    option1: "",
    option2: "",
    option3: "",
    option4: "",
    answer: "",
    explanation: "",
    topic: "React",
    difficulty: "Easy"
  };

  const [formData, setFormData] = useState(emptyForm);

  async function fetchQuestions() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/admin/questions");
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchQuestions();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.question.trim() ||
      !formData.option1.trim() ||
      !formData.option2.trim() ||
      !formData.option3.trim() ||
      !formData.option4.trim() ||
      !formData.answer
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    const duplicate = questions.some(
      (q) =>
        q.question.trim().toLowerCase() ===
          formData.question.trim().toLowerCase() &&
        q.id !== editingId
    );

    if (duplicate) {
      alert("This question already exists.");
      return;
    }

    const payload = {
      question: formData.question.trim(),
      options: [
        formData.option1.trim(),
        formData.option2.trim(),
        formData.option3.trim(),
        formData.option4.trim()
      ],
      answer: formData.answer,
      explanation: formData.explanation.trim(),
      topic: formData.topic.trim(),
      difficulty: formData.difficulty
    };

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await apiRequest(`/api/questions/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });

        alert("Question updated successfully!");
      } else {
        await apiRequest("/api/questions", {
          method: "POST",
          body: JSON.stringify(payload)
        });

        alert("Question added successfully!");
      }

      setFormData(emptyForm);
      setEditingId(null);
      await fetchQuestions();
    } catch (err) {
      setError(err.message);
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(questionId) {
    if (!window.confirm("Are you sure you want to delete this question?")) {
      return;
    }

    try {
      setError("");

      await apiRequest(`/api/questions/${questionId}`, {
        method: "DELETE"
      });

      alert("Question deleted successfully!");
      await fetchQuestions();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEdit(question) {
    setEditingId(question.id);

    setFormData({
      question: question.question,
      option1: question.options[0] || "",
      option2: question.options[1] || "",
      option3: question.options[2] || "",
      option4: question.options[3] || "",
      answer: question.answer,
      explanation: question.explanation || "",
      topic: question.topic,
      difficulty: question.difficulty
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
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

      {error && <p className="error-message">{error}</p>}

      <section className="admin-form-container">
        <h2>{editingId !== null ? "Edit Question" : "Add New Question"}</h2>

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

          {[1, 2, 3, 4].map((number) => (
            <div className="form-group" key={number}>
              <label>Option {number}</label>
              <input
                type="text"
                name={`option${number}`}
                placeholder={`Enter option ${number}`}
                value={formData[`option${number}`]}
                onChange={handleChange}
              />
            </div>
          ))}

          <div className="form-group">
            <label>Correct Answer</label>
            <select
              name="answer"
              value={formData.answer}
              onChange={handleChange}
            >
              <option value="">Select correct answer</option>
              {[1, 2, 3, 4].map((number) => {
                const option = formData[`option${number}`];

                return (
                  <option key={number} value={option} disabled={!option.trim()}>
                    {option.trim() ? `Option ${number}: ${option}` : `Option ${number}`}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="form-group">
            <label>Topic</label>
            <input
              type="text"
              name="topic"
              placeholder="Enter topic"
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

          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId !== null
                ? "Update Question"
                : "Add Question"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormData(emptyForm);
              }}
            >
              Cancel Edit
            </button>
          )}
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
          {[...new Set(questions.map((q) => q.difficulty))].map((difficulty) => (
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

        {loading ? (
          <p>Loading questions...</p>
        ) : filteredQuestions.length === 0 ? (
          <p>No questions found.</p>
        ) : (
          filteredQuestions.map((question, index) => (
            <div className="admin-question-card" key={question.id}>
              <h3>{index + 1}. {question.question}</h3>
              <p>Topic: {question.topic}</p>
              <p>Difficulty: {question.difficulty}</p>
              <p>Correct Answer: {question.answer}</p>
              <p>Explanation: {question.explanation || "No explanation provided."}</p>

              <button onClick={() => handleEdit(question)}>
                Edit
              </button>

              <button onClick={() => handleDelete(question.id)}>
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
