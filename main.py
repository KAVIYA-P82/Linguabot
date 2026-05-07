from flask import Flask, request, jsonify
from flask_cors import CORS
from groq import Groq
import json

app = Flask(__name__)
CORS(app)

# 🔑 REPLACE THIS with your new API key from the Groq dashboard
GROQ_API_KEY = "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"
client = Groq(api_key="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")

# Model selection
TUTOR_MODEL = "llama-3.3-70b-versatile"
GRAMMAR_MODEL = "llama-3.1-8b-instant"

# --- ADDED: Root Route to prevent 404 on the home page ---
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "LinguaBot API is online!",
        "endpoints": ["/api/chat", "/api/grammar", "/api/quiz", "/api/health"]
    })

# --- PROMPT GENERATORS ---

def get_tutor_prompt(language, level):
    return f"""You are LinguaBot, an expert {language} language tutor. 
The student's level is: {level}.

Your role:
- Respond conversationally in {language} first, then provide an English translation in brackets.
- Correct any mistakes the student makes — gently and clearly.
- After each response, add a 💡 Pronunciation Tip relevant to what was said.
- Keep responses concise and encouraging.
- Adapt complexity to the student's level ({level}).

Format every response like:
[{language} response]
(English translation)
💡 Tip: [pronunciation or grammar tip]"""


def get_grammar_prompt(language):
    return f"""You are a {language} grammar expert.
Analyze the user's {language} text and:
1. Identify all grammar mistakes clearly.
2. Provide the corrected version.
3. Explain each correction in simple English.
4. Give a difficulty score out of 10.

Format:
❌ Original: [text]
✅ Corrected: [corrected text]
📝 Explanations:
- [mistake 1]: [explanation]
- [mistake 2]: [explanation]
⭐ Difficulty Score: X/10"""


def get_quiz_prompt(language, level):
    return f"""You are a {language} vocabulary quiz master.
Generate a vocabulary quiz for a {level} learner.

Return EXACTLY this JSON format (no extra text):
{{
  "word": "the {language} word",
  "translation": "English meaning",
  "example_sentence": "a sentence using the word in {language}",
  "example_translation": "English translation of the sentence",
  "options": ["correct answer", "wrong1", "wrong2", "wrong3"],
  "correct_index": 0,
  "tip": "a helpful memory tip"
}}"""


# ─────────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────────

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.json
    user_message = data.get("message", "")
    language = data.get("language", "French")
    level = data.get("level", "beginner")
    history = data.get("history", [])

    messages = [{"role": "system", "content": get_tutor_prompt(language, level)}]
    for h in history[-6:]: 
        messages.append(h)
    messages.append({"role": "user", "content": user_message})

    try:
        response = client.chat.completions.create(
            model=TUTOR_MODEL,
            messages=messages,
            max_tokens=600,
            temperature=0.7
        )
        reply = response.choices[0].message.content
        return jsonify({"reply": reply, "status": "ok"})
    except Exception as e:
        return jsonify({"reply": f"Error: {str(e)}", "status": "error"}), 500


@app.route("/api/grammar", methods=["POST"])
def grammar_check():
    data = request.json
    text = data.get("text", "")
    language = data.get("language", "French")

    messages = [
        {"role": "system", "content": get_grammar_prompt(language)},
        {"role": "user", "content": text}
    ]

    try:
        response = client.chat.completions.create(
            model=GRAMMAR_MODEL,
            messages=messages,
            max_tokens=500,
            temperature=0.3
        )
        reply = response.choices[0].message.content
        return jsonify({"result": reply, "status": "ok"})
    except Exception as e:
        return jsonify({"result": f"Error: {str(e)}", "status": "error"}), 500


@app.route("/api/quiz", methods=["POST"])
def generate_quiz():
    data = request.json
    language = data.get("language", "French")
    level = data.get("level", "beginner")

    messages = [
        {"role": "system", "content": get_quiz_prompt(language, level)},
        {"role": "user", "content": f"Generate one {language} vocabulary quiz question for {level} level."}
    ]

    try:
        response = client.chat.completions.create(
            model=TUTOR_MODEL,
            messages=messages,
            max_tokens=400,
            temperature=0.9
        )
        raw = response.choices[0].message.content.strip()
        
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        
        quiz_data = json.loads(raw)
        return jsonify({"quiz": quiz_data, "status": "ok"})
    except Exception as e:
        return jsonify({"quiz": None, "status": "error", "message": str(e)}), 500


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "LinguaBot backend is running ✅"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)