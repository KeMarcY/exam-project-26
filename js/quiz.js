const quizApp = document.getElementById("quiz-app");
const SHAPES = ["▲", "◆", "●", "■"];
const QUESTION_SECONDS = 20;

const ART_PAGES = {
    "snake": "snake.html",
    "magic-mushrooms": "magic-mushroom.html",
    "poseidon": "poseidon.html"
};

function slugify(name) {
    return name.toLowerCase().trim().replace(/\s+/g, "-");
}

function detectArtId() {
    const params = new URLSearchParams(window.location.search);
    const fromParam = params.get("art");
    if (fromParam) return fromParam.toLowerCase();

    const ref = document.referrer.toLowerCase();
    if (ref.includes("snake.html")) return "snake";
    if (ref.includes("magic-mushroom.html")) return "magic-mushrooms";
    if (ref.includes("poseidon.html")) return "poseidon";

    return null;
}

fetch("json/quiz.json")
    .then((res) => res.json())
    .then((quizzes) => {
        const artId = detectArtId();
        const selectedQuiz = artId
            ? quizzes.find((q) => slugify(q.sculpture) === artId)
            : null;

        if (selectedQuiz) {
            startQuiz(selectedQuiz);
        } else {
            renderPicker(quizzes);
        }
    })
    .catch((err) => {
        console.error(err);
        quizApp.innerHTML = `<div class="quiz-center-card"><h1>Unable to load quiz</h1></div>`;
    });

function renderPicker(quizzes) {
    document.title = "Select Quiz - AAS";
    quizApp.innerHTML = `
        <div class="quiz-center-card">
            <h1>Choose a Quiz</h1>
            <p>Select an artwork to test your knowledge:</p>
            <div class="quiz-actions">
                ${quizzes.map((q) => {
                    const id = slugify(q.sculpture);
                    return `<a class="quiz-action-btn hoverable" href="quiz.html?art=${id}">${q.sculpture}</a>`;
                }).join("")}
            </div>
        </div>
    `;
}

function startQuiz(quizData) {
    const artId = slugify(quizData.sculpture);
    const backPage = ART_PAGES[artId] || "index.html";
    document.title = `${quizData.sculpture} Quiz - AAS`;

    let currentIndex = 0;
    let correctCount = 0;
    let totalPoints = 0;
    let timerId = null;
    let timeLeft = QUESTION_SECONDS;
    let answered = false;

    renderQuestion();

    function renderQuestion() {
        clearInterval(timerId);
        answered = false;
        timeLeft = QUESTION_SECONDS;

        const q = quizData.questions[currentIndex];
        const total = quizData.questions.length;

        quizApp.innerHTML = `
            <div class="quiz-hud">
                <div class="quiz-hud-top">
                    <span class="quiz-title-badge">${quizData.sculpture}</span>
                </div>
                <div class="quiz-timer-track">
                    <div id="quiz-timer-bar" class="quiz-timer-bar"></div>
                </div>
                <div class="quiz-stats">
                    <span class="quiz-pill">${currentIndex + 1} / ${total}</span>
                    <span class="quiz-pill">${totalPoints} pts</span>
                    <span id="quiz-timer-text" class="quiz-pill quiz-timer-pill">${QUESTION_SECONDS}s</span>
                </div>
            </div>

            <div class="quiz-question-card">
                <h1>${q.question}</h1>
            </div>

            <div id="quiz-feedback-slot"></div>

            <div class="quiz-options-grid">
                ${q.options.map((opt, idx) => `
                    <button type="button" class="quiz-option-btn quiz-option-${idx % 4}" data-index="${idx}">
                        <span class="quiz-shape">${SHAPES[idx % 4]}</span>
                        <span class="quiz-option-text"></span>
                        <span class="quiz-option-status"></span>
                    </button>
                `).join("")}
            </div>
        `;

        const buttons = quizApp.querySelectorAll(".quiz-option-btn");
        buttons.forEach((btn, idx) => {
            btn.querySelector(".quiz-option-text").textContent = q.options[idx];
            btn.addEventListener("click", () => handleAnswer(idx));
        });

        const startTime = performance.now();
        const durationMs = QUESTION_SECONDS * 1000;
        const timerBar = document.getElementById("quiz-timer-bar");
        const timerText = document.getElementById("quiz-timer-text");

        timerId = setInterval(() => {
            const elapsed = performance.now() - startTime;
            const remainingMs = Math.max(0, durationMs - elapsed);
            timeLeft = remainingMs / 1000;

            const pct = (remainingMs / durationMs) * 100;
            timerBar.style.width = `${pct}%`;
            timerText.textContent = `${Math.ceil(timeLeft)}s`;

            if (timeLeft <= 5) {
                timerBar.classList.add("is-urgent");
            }

            if (remainingMs <= 0) {
                handleAnswer(-1);
            }
        }, 100);
    }

    function handleAnswer(selectedIndex) {
        if (answered) return;
        answered = true;
        clearInterval(timerId);

        const q = quizData.questions[currentIndex];
        const buttons = quizApp.querySelectorAll(".quiz-option-btn");
        const selectedOption = selectedIndex >= 0 ? q.options[selectedIndex] : null;
        const isCorrect = selectedOption === q.correctAnswer;

        let earnedPoints = 0;
        if (isCorrect) {
            correctCount++;
            earnedPoints = Math.round(500 + 500 * (timeLeft / QUESTION_SECONDS));
            totalPoints += earnedPoints;
        }

        buttons.forEach((btn, idx) => {
            btn.disabled = true;
            const opt = q.options[idx];
            const statusEl = btn.querySelector(".quiz-option-status");

            if (opt === q.correctAnswer) {
                btn.classList.add("is-correct");
                statusEl.textContent = "✓";
            } else if (idx === selectedIndex) {
                btn.classList.add("is-wrong");
                statusEl.textContent = "✕";
            } else {
                btn.classList.add("is-dimmed");
            }
        });

        const isLast = currentIndex === quizData.questions.length - 1;
        const statusTitle = isCorrect
            ? `Correct! +${earnedPoints} pts`
            : selectedIndex === -1
                ? "Time's up!"
                : "Incorrect";

        const feedbackSlot = document.getElementById("quiz-feedback-slot");
        feedbackSlot.innerHTML = `
            <div class="quiz-feedback ${isCorrect ? "" : "is-wrong"}">
                <div class="quiz-feedback-header">
                    <span>${statusTitle}</span>
                </div>
                <p>${q.explanation}</p>
                <button type="button" id="quiz-next-btn" class="quiz-next-btn hoverable">
                    ${isLast ? "See Results" : "Next Question"}
                </button>
            </div>
        `;

        document.getElementById("quiz-next-btn").addEventListener("click", () => {
            if (isLast) {
                renderResults();
            } else {
                currentIndex++;
                renderQuestion();
            }
        });
    }

    function renderResults() {
        const total = quizData.questions.length;
        let message = "Nice effort! Explore the artwork page to uncover every detail.";
        if (correctCount === total) {
            message = "Perfect score! You know this Aarhus sculpture inside and out.";
        } else if (correctCount >= Math.ceil(total * 0.6)) {
            message = "Great job! You caught most of the story behind this piece.";
        }

        quizApp.innerHTML = `
            <div class="quiz-center-card">
                <h1>${quizData.sculpture} Quiz</h1>
                <div class="quiz-score-big">${correctCount} / ${total}</div>
                <div class="quiz-points-total">${totalPoints} pts</div>
                <p>${message}</p>
                <div class="quiz-actions quiz-results-actions">
                    <button type="button" id="quiz-retry-btn" class="quiz-action-btn hoverable">Play Again</button>
                    <a class="quiz-action-btn is-secondary" href="${backPage}">Back to ${quizData.sculpture}</a>
                </div>
            </div>
        `;

        document.getElementById("quiz-retry-btn").addEventListener("click", () => {
            startQuiz(quizData);
        });
    }
}
