
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity
)
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)
from mysql.connector import IntegrityError
from functools import wraps
from db import get_db_connection
import os
import json


# --------------------------------------------------
# APP CONFIGURATION
# --------------------------------------------------

app = Flask(__name__)

CORS(app, resources={
    r"/api/*": {
        "origins": "https://varun-konda.github.io"
    }
})

app.config["JWT_SECRET_KEY"] = os.getenv(
    "JWT_SECRET_KEY",
    "change-this-secret-key"
)

JWTManager(app)


# --------------------------------------------------
# ADMIN AUTHORIZATION
# --------------------------------------------------

def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):

        connection = None
        cursor = None

        try:
            user_id = int(get_jwt_identity())

            connection = get_db_connection()
            cursor = connection.cursor(dictionary=True)

            cursor.execute(
                "SELECT role FROM users WHERE id = %s",
                (user_id,)
            )

            user = cursor.fetchone()

            if not user:
                return jsonify({
                    "message": "User not found."
                }), 404

            if user["role"] != "Admin":
                return jsonify({
                    "message": "Admin access required."
                }), 403

        except Exception:
            return jsonify({
                "message": "Unable to verify Admin access."
            }), 500

        finally:
            if cursor:
                cursor.close()

            if connection and connection.is_connected():
                connection.close()

        return fn(*args, **kwargs)

    return wrapper


# --------------------------------------------------
# HOME ROUTE
# --------------------------------------------------

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "SkillSprint Backend is Running!"
    })


# --------------------------------------------------
# DATABASE TEST
# --------------------------------------------------

@app.route("/api/test-db", methods=["GET"])
def test_db():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT DATABASE()")

        database = cursor.fetchone()

        return jsonify({
            "message": "Database connected successfully!",
            "database": database[0]
        }), 200

    except Exception as error:
        return jsonify({
            "message": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# REGISTER
# --------------------------------------------------

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json() or {}

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({
            "message": "Please fill in all required fields."
        }), 400

    if len(password) < 6:
        return jsonify({
            "message": "Password must contain at least 6 characters."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        password_hash = generate_password_hash(password)

        cursor.execute("""
            INSERT INTO users (name, email, password_hash)
            VALUES (%s, %s, %s)
        """, (name, email, password_hash))

        connection.commit()

        user_id = cursor.lastrowid

        return jsonify({
            "message": "Registration successful!",
            "user": {
                "id": user_id,
                "name": name,
                "email": email
            }
        }), 201

    except IntegrityError:
        return jsonify({
            "message": "An account with this email already exists."
        }), 409

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Registration failed."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# LOGIN
# --------------------------------------------------

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json() or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Please enter email and password."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, name, email, password_hash, role,
                   preferred_topic, preferred_difficulty
            FROM users
            WHERE email = %s
        """, (email,))

        user = cursor.fetchone()

        if not user or not check_password_hash(
            user["password_hash"],
            password
        ):
            return jsonify({
                "message": "Invalid email or password."
            }), 401

        access_token = create_access_token(
            identity=str(user["id"])
        )

        return jsonify({
            "message": "Login successful!",
            "access_token": access_token,
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "role": user["role"],
                "preferred_topic": user["preferred_topic"],
                "preferred_difficulty": user["preferred_difficulty"]
            }
        }), 200

    except Exception:
        return jsonify({
            "message": "Login failed."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# CURRENT USER
# --------------------------------------------------

@app.route("/api/me", methods=["GET"])
@jwt_required()
def get_current_user():

    user_id = int(get_jwt_identity())

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, name, email, role,
                   preferred_topic, preferred_difficulty
            FROM users
            WHERE id = %s
        """, (user_id,))

        user = cursor.fetchone()

        if not user:
            return jsonify({
                "message": "User not found."
            }), 404

        return jsonify({
            "user": user
        }), 200

    except Exception:
        return jsonify({
            "message": "Unable to retrieve user."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()



# --------------------------------------------------
# UPDATE PROFILE
# --------------------------------------------------

@app.route("/api/profile", methods=["PUT"])
@jwt_required()
def update_profile():

    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    name = data.get("name")
    preferred_topic = data.get("preferred_topic")
    preferred_difficulty = data.get("preferred_difficulty")

    if not isinstance(name, str) or not name.strip():
        return jsonify({
            "message": "Name is required."
        }), 400

    if len(name.strip()) > 100:
        return jsonify({
            "message": "Name must be within 100 characters."
        }), 400

    if not isinstance(preferred_topic, str) or len(preferred_topic) > 100:
        return jsonify({
            "message": "Invalid preferred topic."
        }), 400

    if not isinstance(preferred_difficulty, str) or len(preferred_difficulty) > 30:
        return jsonify({
            "message": "Invalid preferred difficulty."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            UPDATE users
            SET name = %s,
                preferred_topic = %s,
                preferred_difficulty = %s
            WHERE id = %s
        """, (
            name.strip(),
            preferred_topic.strip(),
            preferred_difficulty.strip(),
            user_id
        ))

        connection.commit()

        cursor.execute("""
            SELECT id, name, email, role,
                   preferred_topic, preferred_difficulty
            FROM users
            WHERE id = %s
        """, (user_id,))

        user = cursor.fetchone()

        return jsonify({
            "message": "Profile updated successfully!",
            "user": user
        }), 200

    except Exception as error:
        if connection:
            connection.rollback()

        print("UPDATE PROFILE ERROR:", repr(error))

        return jsonify({
            "message": "Unable to update profile."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# SAVE QUIZ RESULT
# --------------------------------------------------


@app.route("/api/quiz-results", methods=["POST"])
@jwt_required()
def save_quiz_result():

    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    answers = data.get("answers", [])

    if not isinstance(answers, list) or not answers:
        return jsonify({
            "message": "No quiz answers were submitted."
        }), 400

    question_ids = []

    for item in answers:
        if (
            not isinstance(item, dict)
            or not isinstance(item.get("questionId"), int)
        ):
            return jsonify({
                "message": "Invalid answer data."
            }), 400

        question_ids.append(item["questionId"])

    if len(question_ids) != len(set(question_ids)):
        return jsonify({
            "message": "Duplicate questions submitted."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        placeholders = ", ".join(["%s"] * len(question_ids))

        cursor.execute(f"""
            SELECT id, question, correct_answer,
                   explanation, topic, difficulty
            FROM questions
            WHERE id IN ({placeholders})
        """, tuple(question_ids))

        database_questions = cursor.fetchall()

        question_map = {
            question["id"]: question
            for question in database_questions
        }

        if len(question_map) != len(question_ids):
            return jsonify({
                "message": "One or more submitted questions do not exist."
            }), 400

        correct_answers = 0
        attempted_questions = 0
        topic_results = {}
        review = []

        for item in answers:

            question = question_map[item["questionId"]]
            selected_answer = item.get("selectedAnswer")

            is_answered = (
                isinstance(selected_answer, str)
                and bool(selected_answer.strip())
            )

            is_correct = (
                is_answered
                and selected_answer == question["correct_answer"]
            )

            if is_answered:
                attempted_questions += 1

            if is_correct:
                correct_answers += 1

            topic = question["topic"]

            if topic not in topic_results:
                topic_results[topic] = {
                    "totalQuestions": 0,
                    "correctAnswers": 0
                }

            topic_results[topic]["totalQuestions"] += 1

            if is_correct:
                topic_results[topic]["correctAnswers"] += 1

            review.append({
                "id": question["id"],
                "question": question["question"],
                "selectedAnswer": selected_answer or "",
                "answer": question["correct_answer"],
                "explanation": question["explanation"] or "",
                "topic": topic,
                "difficulty": question["difficulty"],
                "isCorrect": is_correct
            })

        total_questions = len(answers)

        topic = data.get("topic", "All Topics")
        difficulty = data.get("difficulty", "All Difficulties")

        cursor.execute("""
            INSERT INTO quiz_results (
                user_id,
                topic,
                difficulty,
                score,
                total_questions,
                correct_answers,
                attempted_questions
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (
            user_id,
            topic,
            difficulty,
            correct_answers,
            total_questions,
            correct_answers,
            attempted_questions
        ))

        quiz_result_id = cursor.lastrowid

        for topic_name, result in topic_results.items():

            cursor.execute("""
                INSERT INTO quiz_topic_results (
                    quiz_result_id,
                    topic,
                    total_questions,
                    correct_answers
                )
                VALUES (%s, %s, %s, %s)
            """, (
                quiz_result_id,
                topic_name,
                result["totalQuestions"],
                result["correctAnswers"]
            ))

        connection.commit()

        return jsonify({
            "message": "Quiz result saved successfully!",
            "id": quiz_result_id,
            "score": correct_answers,
            "totalQuestions": total_questions,
            "correctAnswers": correct_answers,
            "attemptedQuestions": attempted_questions,
            "review": review
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        print("SAVE QUIZ RESULT ERROR:", repr(error))

        return jsonify({
            "message": "Unable to save quiz result."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# GET QUIZ RESULTS FOR LOGGED-IN USER
# --------------------------------------------------

@app.route("/api/quiz-results", methods=["GET"])
@jwt_required()
def get_quiz_results():

    user_id = int(get_jwt_identity())

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, topic, difficulty, score,
                   total_questions, correct_answers,
                   attempted_questions, created_at
            FROM quiz_results
            WHERE user_id = %s
            ORDER BY created_at DESC
        """, (user_id,))

        rows = cursor.fetchall()

        results = []

        for row in rows:

            cursor.execute("""
                SELECT topic, total_questions, correct_answers
                FROM quiz_topic_results
                WHERE quiz_result_id = %s
            """, (row["id"],))

            topic_rows = cursor.fetchall()

            topic_results = []

            for topic_row in topic_rows:
                topic_results.append({
                    "topic": topic_row["topic"],
                    "totalQuestions": topic_row["total_questions"],
                    "correctAnswers": topic_row["correct_answers"]
                })

            results.append({
                "id": row["id"],
                "topic": row["topic"],
                "difficulty": row["difficulty"],
                "score": row["score"],
                "totalQuestions": row["total_questions"],
                "correctAnswers": row["correct_answers"],
                "attemptedQuestions": row["attempted_questions"],
                "topicResults": topic_results,
                "date": row["created_at"].isoformat()
            })

        return jsonify({
            "results": results
        }), 200

    except Exception as error:
        print("GET QUIZ RESULTS ERROR:", repr(error))

        return jsonify({
            "message": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# GET FLASHCARD PROGRESS
# --------------------------------------------------

@app.route("/api/flashcard-progress", methods=["GET"])
@jwt_required()
def get_flashcard_progress():

    user_id = int(get_jwt_identity())

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT card_id
            FROM flashcard_progress
            WHERE user_id = %s AND is_difficult = TRUE
        """, (user_id,))

        rows = cursor.fetchall()

        difficult_cards = [
            row["card_id"] for row in rows
        ]

        return jsonify({
            "difficultCards": difficult_cards
        }), 200

    except Exception:
        return jsonify({
            "message": "Unable to retrieve flashcard progress."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# SAVE FLASHCARD PROGRESS
# --------------------------------------------------

@app.route("/api/flashcard-progress", methods=["POST"])
@jwt_required()
def save_flashcard_progress():

    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    card_id = data.get("cardId")
    is_difficult = data.get("isDifficult")

    if (
        not card_id
        or not isinstance(is_difficult, bool)
    ):
        return jsonify({
            "message": "Invalid flashcard progress data."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO flashcard_progress (
                user_id, card_id, is_difficult
            )
            VALUES (%s, %s, %s)
            ON DUPLICATE KEY UPDATE
                is_difficult = VALUES(is_difficult)
        """, (
            user_id,
            card_id,
            is_difficult
        ))

        connection.commit()

        return jsonify({
            "message": "Flashcard progress saved successfully!"
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Unable to save flashcard progress."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# GET QUESTIONS FOR QUIZ
# Correct answers are NOT returned to students.
# --------------------------------------------------

@app.route("/api/questions", methods=["GET"])
@jwt_required()
def get_questions():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, question, options, topic, difficulty
            FROM questions
            ORDER BY id DESC
        """)

        rows = cursor.fetchall()
        questions = []

        for row in rows:

            options = row["options"]

            if isinstance(options, str):
                options = json.loads(options)

            questions.append({
                "id": row["id"],
                "question": row["question"],
                "options": options,
                "topic": row["topic"],
                "difficulty": row["difficulty"]
            })

        return jsonify({
            "questions": questions
        }), 200

    except Exception:
        return jsonify({
            "message": "Unable to retrieve questions."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# GET QUESTIONS FOR ADMIN
# Correct answers are included for Admin only.
# --------------------------------------------------

@app.route("/api/admin/questions", methods=["GET"])
@admin_required
def get_admin_questions():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, question, options, correct_answer,
                   explanation, topic, difficulty
            FROM questions
            ORDER BY id DESC
        """)

        rows = cursor.fetchall()
        questions = []

        for row in rows:

            options = row["options"]

            if isinstance(options, str):
                options = json.loads(options)

            questions.append({
                "id": row["id"],
                "question": row["question"],
                "options": options,
                "answer": row["correct_answer"],
                "explanation": row["explanation"] or "",
                "topic": row["topic"],
                "difficulty": row["difficulty"]
            })

        return jsonify({
            "questions": questions
        }), 200

    except Exception:
        return jsonify({
            "message": "Unable to retrieve Admin questions."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# VALIDATE QUESTION DATA
# --------------------------------------------------

def validate_question_data(data):

    question = data.get("question")
    options = data.get("options")
    answer = data.get("answer")
    topic = data.get("topic")
    difficulty = data.get("difficulty")
    explanation = data.get("explanation", "")

    if not isinstance(question, str) or not question.strip():
        return None

    if not isinstance(options, list) or len(options) != 4:
        return None

    if not all(
        isinstance(option, str) and option.strip()
        for option in options
    ):
        return None

    if not isinstance(answer, str) or answer not in options:
        return None

    if not isinstance(topic, str) or not topic.strip():
        return None

    if difficulty not in ["Easy", "Medium", "Hard"]:
        return None

    if not isinstance(explanation, str):
        return None

    return {
        "question": question.strip(),
        "options": [option.strip() for option in options],
        "answer": answer,
        "explanation": explanation.strip(),
        "topic": topic.strip(),
        "difficulty": difficulty
    }


# --------------------------------------------------
# ADD QUESTION - ADMIN ONLY
# --------------------------------------------------

@app.route("/api/questions", methods=["POST"])
@admin_required
def add_question():

    data = request.get_json() or {}
    question_data = validate_question_data(data)

    if not question_data:
        return jsonify({
            "message": "Invalid question data. Check all required fields."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO questions (
                question,
                options,
                correct_answer,
                explanation,
                topic,
                difficulty
            )
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            question_data["question"],
            json.dumps(question_data["options"]),
            question_data["answer"],
            question_data["explanation"],
            question_data["topic"],
            question_data["difficulty"]
        ))

        connection.commit()

        return jsonify({
            "message": "Question added successfully!",
            "id": cursor.lastrowid
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()

        print("ADD QUESTION ERROR:", e)

        return jsonify({
            "message": "Unable to add question.",
            "error": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# UPDATE QUESTION - ADMIN ONLY
# --------------------------------------------------

@app.route("/api/questions/<int:question_id>", methods=["PUT"])
@admin_required
def update_question(question_id):

    data = request.get_json() or {}
    question_data = validate_question_data(data)

    if not question_data:
        return jsonify({
            "message": "Invalid question data. Check all required fields."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE questions
            SET question = %s,
                options = %s,
                correct_answer = %s,
                explanation = %s,
                topic = %s,
                difficulty = %s
            WHERE id = %s
        """, (
            question_data["question"],
            json.dumps(question_data["options"]),
            question_data["answer"],
            question_data["explanation"],
            question_data["topic"],
            question_data["difficulty"],
            question_id
        ))

        if cursor.rowcount == 0:
            connection.rollback()

            return jsonify({
                "message": "Question not found."
            }), 404

        connection.commit()

        return jsonify({
            "message": "Question updated successfully!"
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Unable to update question."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# DELETE QUESTION - ADMIN ONLY
# --------------------------------------------------

@app.route("/api/questions/<int:question_id>", methods=["DELETE"])
@admin_required
def delete_question(question_id):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            DELETE FROM questions
            WHERE id = %s
        """, (question_id,))

        if cursor.rowcount == 0:
            return jsonify({
                "message": "Question not found."
            }), 404

        connection.commit()

        return jsonify({
            "message": "Question deleted successfully!"
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Unable to delete question."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# --------------------------------------------------
# RUN APPLICATION
# --------------------------------------------------

if __name__ == "__main__":
    app.run(debug=False)
