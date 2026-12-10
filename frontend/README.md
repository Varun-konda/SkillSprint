# SkillSprint – Interview Preparation Platform

SkillSprint is a React-based interview preparation platform designed to help users practice technical interview questions, revise important concepts, track learning progress, and analyze quiz performance.

## 🚀 Features

### 📊 Dashboard
- View total quizzes attempted.
- Track average quiz scores.
- Monitor questions practiced.
- View study streaks.
- Check recent quiz activity.

### 📝 Practice Quiz
- Practice multiple-choice questions.
- Filter questions by topic and difficulty.
- Countdown timer for quizzes.
- Instant score calculation.
- Review correct answers and explanations.
- Save quiz results.

### 📚 Flashcards
- Revise important technical concepts.
- Reveal answers interactively.
- Mark difficult flashcards.
- Review difficult cards separately.
- Save difficult-card selections using Local Storage.

### 📈 Analytics
- Visualize quiz performance using charts.
- Analyze topic-wise performance.
- Track quiz history and accuracy.
- View correct and incorrect answer statistics.

### ⚙️ Admin Panel
- Add new quiz questions.
- Edit and delete existing questions.
- Search and filter questions.
- Set topics, difficulty levels, and correct answers.
- Manage quiz content.

### 👤 User Profile
- Create and update profile details.
- Set preferred topics and difficulty levels.
- View personal quiz statistics.
- Track quiz history.
- Analyze topic-wise performance.

## 🛠️ Technologies Used

- React.js
- JavaScript (ES6+)
- HTML5
- CSS3
- React Router DOM
- Recharts
- Browser Local Storage
- Vite

## 📂 Project Structure

```text
SkillSprint/
└── src/
    ├── assets/
    ├── components/
    │   └── Sidebar.jsx
    ├── pages/
    │   ├── Dashboard.jsx
    │   ├── Quiz.jsx
    │   ├── Flashcards.jsx
    │   ├── Analytics.jsx
    │   ├── Admin.jsx
    │   └── Profile.jsx
    ├── App.jsx
    ├── App.css
    └── index.css
```

## 💻 Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/Varun-konda/SkillSprint.git
```

2. Navigate to the project directory:

```bash
cd SkillSprint
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal.

## 💾 Data Storage

SkillSprint currently uses browser Local Storage to save:
- User profile information
- Quiz results
- Admin-created questions
- Difficult flashcards

Data is stored locally in the browser rather than in a shared backend database.

## 🎯 Project Objective

The objective of SkillSprint is to provide an interactive learning environment where users can practice technical interview questions, strengthen their concepts, and monitor their preparation progress.

## 👨‍💻 Developer

**Varun Konda**

GitHub: [Varun-konda](https://github.com/Varun-konda)

---

⭐ If you find this project useful, consider giving it a star!