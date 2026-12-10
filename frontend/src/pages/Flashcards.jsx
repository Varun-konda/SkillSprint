
import { useState, useEffect } from "react";
import { apiRequest } from "../services/api";

const flashcards = [
  {
    id: "react-intro",
    question: "What is React?",
    answer:
      "React is a JavaScript library used to build user interfaces."
  },
  {
    id: "jsx-intro",
    question: "What is JSX?",
    answer:
      "JSX is a syntax extension that allows us to write HTML-like code inside JavaScript."
  },
  {
    id: "usestate-intro",
    question: "What is useState?",
    answer:
      "useState is a React Hook used to add and manage state in functional components."
  },
  {
    id: "useeffect-intro",
    question: "What is useEffect?",
    answer:
      "useEffect is a React Hook used to handle side effects such as API calls and timers."
  }
];

function Flashcards() {
  const [currentCard, setCurrentCard] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [difficultCards, setDifficultCards] = useState([]);
  const [reviewMode, setReviewMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load this user's difficult cards from MySQL.
  useEffect(() => {
    async function loadProgress() {
      try {
        const data = await apiRequest("/api/flashcard-progress");

        setDifficultCards(data.difficultCards || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, []);

  const displayedCards = reviewMode
    ? flashcards.filter((card) =>
        difficultCards.includes(card.id)
      )
    : flashcards;

  const card = displayedCards[currentCard];

  async function toggleDifficult() {
    if (!card || saving) return;

    const isCurrentlyDifficult = difficultCards.includes(card.id);
    const newStatus = !isCurrentlyDifficult;

    setSaving(true);
    setError("");

    try {
      await apiRequest("/api/flashcard-progress", {
        method: "POST",
        body: JSON.stringify({
          cardId: card.id,
          isDifficult: newStatus
        })
      });

      setDifficultCards((previous) =>
        newStatus
          ? [...previous, card.id]
          : previous.filter((id) => id !== card.id)
      );

      setCurrentCard(0);
      setShowAnswer(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="dashboard">
        <p>Loading flashcard progress...</p>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Flashcards</h1>
          <p>Revise important interview concepts.</p>
        </div>
      </header>

      <section className="flashcard-container">

        {error && (
          <p className="auth-error">{error}</p>
        )}

        {displayedCards.length > 0 ? (
          <>
            <p>
              Card {currentCard + 1} of {displayedCards.length}
            </p>

            <div className="flashcard">
              <h2>
                {showAnswer ? card.answer : card.question}
              </h2>
            </div>

            <div className="flashcard-actions">
              <button
                onClick={() =>
                  setShowAnswer((previous) => !previous)
                }
              >
                {showAnswer ? "Show Question" : "Reveal Answer"}
              </button>

              <button
                onClick={() => {
                  setCurrentCard(
                    (previous) =>
                      (previous + 1) % displayedCards.length
                  );
                  setShowAnswer(false);
                }}
              >
                Next Card
              </button>

              <button
                onClick={toggleDifficult}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : difficultCards.includes(card.id)
                    ? "Remove Difficult"
                    : "Mark as Difficult"}
              </button>
            </div>

            <button
              className="review-cards-btn"
              onClick={() => {
                setReviewMode((previous) => !previous);
                setCurrentCard(0);
                setShowAnswer(false);
                setError("");
              }}
            >
              {reviewMode ? "Show All Cards" : "Review Difficult Cards"}
            </button>
          </>
        ) : (
          <p>
            No difficult cards marked yet. Mark a card as difficult first!
          </p>
        )}

      </section>
    </main>
  );
}

export default Flashcards;
