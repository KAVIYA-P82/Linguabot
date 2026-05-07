// ── CONFIG ──
const API_BASE = "http://127.0.0.1:5000/api";

// ── STATE ──
let state = {
  language: "French",
  level: "beginner",
  mode: "chat",
  history: [],
  xp: 0,
  streak: 0,
  currentQuiz: null,
};

// ── ELEMENT REFS ──
const chatWindow    = document.getElementById("chat-window");
const chatInput     = document.getElementById("chat-input");
const sendBtn       = document.getElementById("send-btn");
const grammarInput  = document.getElementById("grammar-input");
const grammarBtn    = document.getElementById("grammar-btn");
const grammarResult = document.getElementById("grammar-result");
const quizContainer = document.getElementById("quiz-container");
const startQuizBtn  = document.getElementById("start-quiz-btn");
const xpCount       = document.getElementById("xp-count");
const xpBar         = document.getElementById("xp-bar");
const streakCount   = document.getElementById("streak-count");
const clearBtn      = document.getElementById("clear-btn");
const chatSubtitle  = document.getElementById("chat-subtitle");

// ── INIT ──
document.getElementById("language-select").addEventListener("change", (e) => {
  state.language = e.target.value;
  updateSubtitle();
});

document.querySelectorAll(".level-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".level-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.level = btn.dataset.level;
    updateSubtitle();
  });
});

document.querySelectorAll(".mode-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.mode = btn.dataset.mode;
    switchSection(state.mode);
  });
});

function switchSection(mode) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.getElementById(`${mode}-section`).classList.add("active");
}

function updateSubtitle() {
  chatSubtitle.innerHTML = `Practicing <strong>${state.language}</strong> · ${capitalize(state.level)}`;
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ── XP SYSTEM ──
function addXP(amount) {
  state.xp += amount;
  xpCount.textContent = `${state.xp} XP`;
  const progress = Math.min((state.xp % 100) / 100 * 100, 100);
  xpBar.style.width = progress + "%";
  showToast(`+${amount} XP ✦`);
}

function showToast(msg) {
  const toast = document.createElement("div");
  toast.className = "xp-toast";
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

function updateStreak(correct) {
  if (correct) {
    state.streak++;
  } else {
    state.streak = 0;
  }
  streakCount.textContent = `${state.streak} streak`;
}

// ── CHAT ──
sendBtn.addEventListener("click", sendChat);
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); }
});

async function sendChat() {
  const text = chatInput.value.trim();
  if (!text) return;

  appendMessage("user", text);
  chatInput.value = "";
  state.history.push({ role: "user", content: text });

  const typingEl = appendTyping();

  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        language: state.language,
        level: state.level,
        history: state.history.slice(-6),
      }),
    });
    const data = await res.json();
    typingEl.remove();

    const reply = data.reply || "Sorry, something went wrong.";
    appendMessage("bot", reply);
    state.history.push({ role: "assistant", content: reply });
    addXP(5);
  } catch (err) {
    typingEl.remove();
    appendMessage("bot", "⚠️ Could not reach the server. Is the backend running?");
  }
}

function appendMessage(role, text) {
  const div = document.createElement("div");
  div.className = `message ${role === "bot" ? "bot-message" : "user-message"}`;
  div.innerHTML = `
    <div class="msg-avatar">${role === "bot" ? "🤖" : "🧑"}</div>
    <div class="msg-bubble">${escapeHtml(text)}</div>
  `;
  chatWindow.appendChild(div);
  chatWindow.scrollTop = chatWindow.scrollHeight;
  return div;
}

function appendTyping() {
  const div = document.createElement("div");
  div.className = "message bot-message";
  div.innerHTML = `
    <div class="msg-avatar">🤖</div>
    <div class="typing-indicator">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;
  chatWindow.appendChild(div);
  chatWindow.scrollTop = chatWindow.scrollHeight;
  return div;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br/>");
}

// ── GRAMMAR ──
grammarBtn.addEventListener("click", checkGrammar);

async function checkGrammar() {
  const text = grammarInput.value.trim();
  if (!text) return;

  grammarBtn.disabled = true;
  grammarBtn.innerHTML = `<span class="spinner"></span> Checking…`;
  grammarResult.classList.add("hidden");

  try {
    const res = await fetch(`${API_BASE}/grammar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language: state.language }),
    });
    const data = await res.json();
    grammarResult.textContent = data.result;
    grammarResult.classList.remove("hidden");
    addXP(10);
  } catch {
    grammarResult.textContent = "⚠️ Could not reach the server.";
    grammarResult.classList.remove("hidden");
  } finally {
    grammarBtn.disabled = false;
    grammarBtn.textContent = "Check Grammar ✦";
  }
}

// ── QUIZ ──
startQuizBtn.addEventListener("click", loadQuiz);

async function loadQuiz() {
  startQuizBtn.disabled = true;
  startQuizBtn.innerHTML = `<span class="spinner"></span> Generating…`;

  try {
    const res = await fetch(`${API_BASE}/quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: state.language, level: state.level }),
    });
    const data = await res.json();

    if (data.status === "ok" && data.quiz) {
      state.currentQuiz = data.quiz;
      renderQuiz(data.quiz);
    } else {
      quizContainer.innerHTML = `<p style="color:var(--accent3)">Failed to generate quiz. Try again.</p>
        <button class="primary-btn" id="start-quiz-btn">Generate Quiz ✦</button>`;
      document.getElementById("start-quiz-btn").addEventListener("click", loadQuiz);
    }
  } catch {
    quizContainer.innerHTML = `<p style="color:var(--accent3)">⚠️ Server not reachable.</p>
      <button class="primary-btn" id="start-quiz-btn">Generate Quiz ✦</button>`;
    document.getElementById("start-quiz-btn").addEventListener("click", loadQuiz);
  }
}

function renderQuiz(quiz) {
  // Shuffle options display order
  const indices = [0, 1, 2, 3];
  const shuffled = indices.map((i) => ({ label: quiz.options[i], isCorrect: i === quiz.correct_index }))
    .sort(() => Math.random() - 0.5);

  quizContainer.innerHTML = `
    <div class="quiz-card">
      <div class="quiz-word">${quiz.word}</div>
      <div class="quiz-example">"${quiz.example_sentence}"<br><span style="color:var(--text-muted);font-style:normal">${quiz.example_translation}</span></div>
      <div class="quiz-question">What does this word mean in English?</div>
      <div class="quiz-options" id="quiz-options">
        ${shuffled.map((opt, i) => `
          <button class="quiz-option" data-correct="${opt.isCorrect}" data-idx="${i}">
            ${opt.label}
          </button>`).join("")}
      </div>
      <div id="quiz-feedback" class="quiz-feedback" style="display:none"></div>
    </div>
  `;

  document.querySelectorAll(".quiz-option").forEach(btn => {
    btn.addEventListener("click", () => handleQuizAnswer(btn, quiz));
  });
}

function handleQuizAnswer(btn, quiz) {
  const isCorrect = btn.dataset.correct === "true";

  // Disable all options
  document.querySelectorAll(".quiz-option").forEach(b => {
    b.disabled = true;
    if (b.dataset.correct === "true") b.classList.add("correct");
  });
  if (!isCorrect) btn.classList.add("wrong");

  const feedback = document.getElementById("quiz-feedback");
  feedback.style.display = "block";

  if (isCorrect) {
    feedback.className = "quiz-feedback correct-fb";
    feedback.textContent = `✅ Correct! 💡 ${quiz.tip}`;
    addXP(20);
    updateStreak(true);
  } else {
    feedback.className = "quiz-feedback wrong-fb";
    feedback.textContent = `❌ Not quite. The answer was "${quiz.translation}". 💡 ${quiz.tip}`;
    updateStreak(false);
  }

  // Next question button
  setTimeout(() => {
    const nextBtn = document.createElement("button");
    nextBtn.className = "primary-btn";
    nextBtn.style.margin = "16px auto 0";
    nextBtn.style.display = "block";
    nextBtn.textContent = "Next Word →";
    nextBtn.addEventListener("click", loadQuiz);
    document.querySelector(".quiz-card").appendChild(nextBtn);
  }, 600);
}

// ── CLEAR ──
clearBtn.addEventListener("click", () => {
  state.history = [];
  chatWindow.innerHTML = `
    <div class="message bot-message intro-msg">
      <div class="msg-avatar">🤖</div>
      <div class="msg-bubble">
        <p>Session cleared! Ready to practice ${state.language} again? 🌐</p>
      </div>
    </div>`;
});