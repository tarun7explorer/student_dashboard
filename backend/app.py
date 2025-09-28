from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timedelta

app = Flask(__name__)
CORS(app)  # Enable CORS for all origins (dev)

# Dummy credentials
VALID_USERNAME = "student"
VALID_PASSWORD = "1234"

@app.route("/login", methods=["POST"])
def login():
    data = request.get_json(force=True, silent=True) or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")
    if username == VALID_USERNAME and password == VALID_PASSWORD:
        # In a real app, return a token. For now, return basic info
        return jsonify({"ok": True, "name": "Alex Johnson"})
    return jsonify({"ok": False, "message": "Invalid credentials"}), 401

@app.route("/courses", methods=["GET"])
def courses():
    # Static data; could be moved to data.json / SQLite later
    data = [
        {"id": 1, "name": "Introduction to Computer Science", "instructor": "Dr. Lewis", "progress": 72},
        {"id": 2, "name": "Linear Algebra", "instructor": "Prof. Kim", "progress": 40},
        {"id": 3, "name": "Web Development Fundamentals", "instructor": "Ms. Patel", "progress": 88},
        {"id": 4, "name": "Data Structures", "instructor": "Dr. Gomez", "progress": 55},
    ]
    return jsonify(data)

@app.route("/tasks", methods=["GET"])
def tasks():
    now = datetime.utcnow()
    data = [
        {"id": 101, "title": "Homework 2: Vectors", "course": "Linear Algebra", "dueDate": (now + timedelta(days=1)).isoformat()},
        {"id": 102, "title": "Lab: Linked Lists", "course": "Data Structures", "dueDate": (now + timedelta(days=3)).isoformat()},
        {"id": 103, "title": "Quiz: HTML & CSS", "course": "Web Development Fundamentals", "dueDate": (now - timedelta(days=1)).isoformat()},
        {"id": 104, "title": "Project Proposal", "course": "Introduction to Computer Science", "dueDate": (now + timedelta(days=7)).isoformat()},
    ]
    return jsonify(data)

if __name__ == "__main__":
    # Dev server
    app.run(host="0.0.0.0", port=5000, debug=True)

from flask import Flask, render_template

# Create the Flask application instance
app = Flask(__name__)



from flask import Flask, render_template

app = Flask(__name__)

# This route serves the 'home.html' file from the 'templates' folder
@app.route('/')
def home():
    return render_template('home.html')

# This route serves the 'login_page.html' file
@app.route('/login')
def login():
    return render_template('login_page.html')

if __name__ == '__main__':
    # 'debug=True' is useful for development as it automatically restarts the server on code changes
    # 'port=5000' ensures the server runs on the standard port for local development
    app.run(debug=True, port=5000)