
import { useState, useEffect } from "react";

const flashcards = [
  {
    question: "What is React?",
    answer:
      "React is a JavaScript library used to build user interfaces."
  },
  {
    question: "What is JSX?",
    answer:
      "JSX is a syntax extension that allows us to write HTML-like code inside JavaScript."
  },
  {
    question: "What is useState?",
    answer:
      "useState is a React Hook used to add and manage state in functional components."
  },
  {
    question: "What is useEffect?",
    answer:
      "useEffect is a React Hook used to handle side effects such as API calls and timers."
  }
];

function Flashcards() {
  const [currentCard, setCurrentCard] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [difficultCards, setDifficultCards] = useState(() => {
    const savedCards = localStorage.getItem("difficultCards");

    return savedCards ? JSON.parse(savedCards) : [];
    }); 
  const [reviewMode, setReviewMode] = useState(false);

  useEffect(() => {
    localStorage.setItem(
        "difficultCards",
        JSON.stringify(difficultCards)
    );
    }, [difficultCards]);

  const displayedCards = reviewMode
    ? flashcards.filter((card, index) =>
        difficultCards.includes(index)
        )
    : flashcards;
  const card = displayedCards[currentCard];


    function toggleDifficult() {
        const originalIndex = flashcards.indexOf(card);

        setDifficultCards((previous) =>
            previous.includes(originalIndex)
            ? previous.filter((index) => index !== originalIndex)
            : [...previous, originalIndex]
        );

        setCurrentCard(0);
        setShowAnswer(false);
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
                    onClick={() => setShowAnswer((previous) => !previous)}
                    >
                    {showAnswer ? "Show Question" : "Reveal Answer"}
                    </button>

                    <button
                    onClick={() => {
                        setCurrentCard(
                        (previous) => (previous + 1) % displayedCards.length
                        );
                        setShowAnswer(false);
                    }}
                    >
                    Next Card
                    </button>

                    <button onClick={toggleDifficult}>
                    {difficultCards.includes(flashcards.indexOf(card))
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
                  }}
                >
                  {reviewMode ? "Show All Cards" : "Review Difficult Cards"}
                </button>
                </>

            ) : (

                <p>No difficult cards marked yet. Mark a card as difficult first!</p>

            )}

        </section>

    </main>
  );
}

export default Flashcards;
