// ==========================================
// PROJECT: LOCKDOWN
// COMPLETE GAME SCRIPT
// ==========================================

// 1. SUPABASE CONNECTION
// Paste your own Project URL and Publishable key below.
// Do NOT use your database password or secret/service_role key.

const SUPABASE_URL = "https://oelegtonlhlwpqaekzww.supabase.co";
const SUPABASE_KEY = "sb_publishable_sZWq1GRBW1co2WOyEhAXLA_UwE-2s4O";


let database = null;
let databaseProblem = "";

if (!window.supabase) {
    databaseProblem = "SUPABASE LIBRARY DID NOT LOAD. CHECK YOUR INTERNET CONNECTION.";
} else if (
    !SUPABASE_URL.startsWith("https://") ||
    SUPABASE_URL === "PASTE_YOUR_PROJECT_URL_HERE"
) {
    databaseProblem = "PROJECT URL IS MISSING OR INCORRECT.";
} else if (
    !SUPABASE_KEY ||
    SUPABASE_KEY === "PASTE_YOUR_PUBLISHABLE_KEY_HERE"
) {
    databaseProblem = "PUBLISHABLE KEY IS MISSING.";
} else {
    try {
        database = window.supabase.createClient(
            SUPABASE_URL.trim(),
            SUPABASE_KEY.trim()
        );
    } catch (error) {
        databaseProblem = "COULD NOT START SUPABASE. CHECK YOUR DETAILS.";
        console.error(error);
    }
}

// ==========================================
// GAME SETTINGS
// ==========================================

const GAME_TIME = 300;

const puzzles = [
    {
        title: "THE FIRST TEST",
        question: "I follow you everywhere, but disappear in the dark. What am I?",
        answer: "shadow"
    },
    {
        title: "THE SECOND TEST",
        question: "I have keys but no locks. I have space but no room. What am I?",
        answer: "keyboard"
    },
    {
        title: "THE THIRD TEST",
        question: "The more you take away from me, the bigger I become. What am I?",
        answer: "hole"
    },
    {
        title: "THE FOURTH TEST",
        question: "I have a face and two hands, but no arms or legs. What am I?",
        answer: "clock"
    },
    {
        title: "THE FIFTH TEST",
        question: "The more of me there is, the less you see. What am I?",
        answer: "darkness"
    },
    {
        title: "THE FINAL RIDDLE",
        question: "I can be cracked, made, told and played. What am I?",
        answer: "joke"
    }
];

const memoryLevels = [
    {
        words: ["ORBIT", "SHADOW", "CIPHER"],
        delay: 1000
    },
    {
        words: ["VECTOR", "PHANTOM", "SIGNAL", "MATRIX"],
        delay: 750
    },
    {
        words: ["QUANTUM", "FRACTURE", "NEBULA", "ENCRYPT", "OVERRIDE"],
        delay: 850
    }
];

const GAME_PASSWORD = "override";
const FINAL_ANSWER = "takeover";

// ==========================================
// GAME STATE
// ==========================================

let currentPuzzle = 0;
let currentLevel = 0;
let timeRemaining = GAME_TIME;
let timerInterval = null;
let missionStarted = false;
let gameFailed = false;
let gameWon = false;
let memoryRunning = false;
let scoreSubmitted = false;

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const get = id => document.getElementById(id);

function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.add("hidden");
    });

    get(screenId).classList.remove("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function normalise(value) {
    return value.trim().toLowerCase();
}

function wait(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );
}

// ==========================================
// COUNTDOWN TIMER
// ==========================================

function updateTimerDisplay() {
    get("countdownTimer").textContent = formatTime(timeRemaining);

    if (timeRemaining <= 30) {
        get("timerPanel").classList.add("warning");
    } else {
        get("timerPanel").classList.remove("warning");
    }
}

function startTimer() {
    if (missionStarted) return;

    missionStarted = true;
    timeRemaining = GAME_TIME;

    get("timerPanel").classList.remove("hidden");
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        if (gameFailed || gameWon) return;

        timeRemaining--;
        updateTimerDisplay();

        if (timeRemaining <= 0) {
            stopTimer();
            failMission("TIME EXPIRED");
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function getCompletionSeconds() {
    return GAME_TIME - timeRemaining;
}

// ==========================================
// FAILURE AND RESTART
// ==========================================

function failMission(message) {
    if (gameFailed || gameWon) return;

    gameFailed = true;
    memoryRunning = false;

    stopTimer();

    get("failureMessage").textContent = message;
    get("timerPanel").classList.add("hidden");

    showScreen("failureScreen");
}

function resetGame() {
    stopTimer();

    currentPuzzle = 0;
    currentLevel = 0;
    timeRemaining = GAME_TIME;

    missionStarted = false;
    gameFailed = false;
    gameWon = false;
    memoryRunning = false;
    scoreSubmitted = false;

    get("puzzleAnswer").value = "";
    get("passwordInput").value = "";
    get("memoryAnswer").value = "";
    get("finalAnswer").value = "";
    get("playerName").value = "";

    get("puzzleFeedback").textContent = "";
    get("passwordFeedback").textContent = "";
    get("gameMessage").textContent = "Press start when you're ready.";
    get("finalFeedback").textContent = "";
    get("leaderboardFeedback").textContent = "";

    get("wordDisplay").textContent = "READY?";
    get("gameAnswerArea").classList.add("hidden");
    get("startGameButton").classList.remove("hidden");

    get("timerPanel").classList.add("hidden");
    get("timerPanel").classList.remove("warning");

    get("progressBar").style.width = "0%";
    get("victoryMessage").classList.add("hidden");
    get("scoreSubmission").classList.add("hidden");
    get("endingLeaderboardButton").classList.add("hidden");

    get("saveScoreButton").disabled = false;
    get("saveScoreButton").textContent = "SUBMIT SCORE";

    showScreen("introScreen");
}

// ==========================================
// START MISSION
// ==========================================

get("startButton").addEventListener("click", () => {
    resetGame();
    startTimer();
    showScreen("missionScreen");
});

get("enterPuzzleButton").addEventListener("click", () => {
    displayPuzzle();
    showScreen("puzzleScreen");
});

get("restartButton").addEventListener("click", resetGame);

// ==========================================
// SIX RIDDLES
// ==========================================

function displayPuzzle() {
    const puzzle = puzzles[currentPuzzle];

    get("puzzleProgress").textContent =
        `PUZZLE ${currentPuzzle + 1} OF ${puzzles.length}`;

    get("puzzleTitle").textContent = puzzle.title;
    get("puzzleQuestion").textContent = puzzle.question;

    get("puzzleAnswer").value = "";
    get("puzzleFeedback").textContent = "";
    get("puzzleAnswer").focus();
}

get("submitPuzzleButton").addEventListener("click", checkPuzzle);

get("puzzleAnswer").addEventListener("keydown", event => {
    if (event.key === "Enter") checkPuzzle();
});

function checkPuzzle() {
    if (gameFailed || gameWon) return;

    const answer = normalise(get("puzzleAnswer").value);

    if (!answer) {
        get("puzzleFeedback").textContent = "ERROR: ENTER AN ANSWER.";
        return;
    }

    if (answer === puzzles[currentPuzzle].answer) {
        currentPuzzle++;

        if (currentPuzzle === puzzles.length) {
            showPasswordScreen();
        } else {
            get("puzzleFeedback").textContent =
                "ACCESS GRANTED. NEXT SECURITY LAYER UNLOCKED.";

            setTimeout(() => {
                if (!gameFailed && !gameWon) displayPuzzle();
            }, 900);
        }
    } else {
        failMission("INCORRECT ANSWER. ALL PROGRESS ERASED.");
    }
}

// ==========================================
// PASSWORD
// ==========================================

function showPasswordScreen() {
    get("revealedPassword").textContent = "OVERRIDE";
    get("passwordInput").value = "";
    get("passwordFeedback").textContent = "";

    showScreen("passwordScreen");
}

get("unlockButton").addEventListener("click", checkPassword);

get("passwordInput").addEventListener("keydown", event => {
    if (event.key === "Enter") checkPassword();
});

function checkPassword() {
    if (gameFailed || gameWon) return;

    const answer = normalise(get("passwordInput").value);

    if (answer === GAME_PASSWORD) {
        currentLevel = 0;
        showScreen("gameScreen");
        prepareMemoryLevel();
    } else {
        failMission("WRONG PASSWORD. SECURITY RESET.");
    }
}

// ==========================================
// MEMORY GAME
// ==========================================

function prepareMemoryLevel() {
    if (gameFailed || gameWon) return;

    get("gameLevel").textContent =
        `LEVEL ${currentLevel + 1} OF ${memoryLevels.length}`;

    get("wordDisplay").textContent = "READY?";
    get("gameMessage").textContent =
        "Memorise the words in the correct order.";

    get("gameAnswerArea").classList.add("hidden");
    get("startGameButton").classList.remove("hidden");
    get("memoryAnswer").value = "";
}

get("startGameButton").addEventListener("click", runMemoryLevel);

async function runMemoryLevel() {
    if (gameFailed || gameWon || memoryRunning) return;

    memoryRunning = true;

    const level = memoryLevels[currentLevel];

    get("startGameButton").classList.add("hidden");
    get("gameMessage").textContent = "MEMORISE NOW...";

    for (const word of level.words) {
        if (gameFailed || gameWon) {
            memoryRunning = false;
            return;
        }

        get("wordDisplay").textContent = word;
        await wait(level.delay);

        if (gameFailed || gameWon) {
            memoryRunning = false;
            return;
        }

        get("wordDisplay").textContent = "████████";
        await wait(250);
    }

    if (gameFailed || gameWon) {
        memoryRunning = false;
        return;
    }

    get("wordDisplay").textContent = "ENTER SEQUENCE";
    get("gameMessage").textContent =
        "Type every word in the exact order, separated by spaces.";

    get("gameAnswerArea").classList.remove("hidden");
    get("memoryAnswer").focus();

    memoryRunning = false;
}

get("submitMemoryButton").addEventListener("click", checkMemory);

get("memoryAnswer").addEventListener("keydown", event => {
    if (event.key === "Enter") checkMemory();
});

function checkMemory() {
    if (gameFailed || gameWon || memoryRunning) return;

    const answer = normalise(get("memoryAnswer").value)
        .split(/\s+/)
        .filter(Boolean);

    const correct = memoryLevels[currentLevel].words
        .map(word => word.toLowerCase());

    const isCorrect =
        answer.length === correct.length &&
        answer.every((word, index) => word === correct[index]);

    if (!isCorrect) {
        failMission("MEMORY PROTOCOL FAILED. START AGAIN.");
        return;
    }

    currentLevel++;

    if (currentLevel === memoryLevels.length) {
        showScreen("finalScreen");
    } else {
        get("gameMessage").textContent =
            "CORRECT. NEXT LEVEL UNLOCKED.";

        get("memoryAnswer").value = "";

        setTimeout(() => {
            if (!gameFailed && !gameWon) prepareMemoryLevel();
        }, 1000);
    }
}

// ==========================================
// FINAL CLUE
// ==========================================

get("finalSubmitButton").addEventListener("click", checkFinalAnswer);

get("finalAnswer").addEventListener("keydown", event => {
    if (event.key === "Enter") checkFinalAnswer();
});

function checkFinalAnswer() {
    if (gameFailed || gameWon) return;

    const answer = normalise(get("finalAnswer").value);

    if (answer === FINAL_ANSWER) {
        startEnding();
    } else {
        failMission("FINAL SECURITY TEST FAILED.");
    }
}

// ==========================================
// CINEMATIC SYSTEM TAKEOVER
// ==========================================

async function startEnding() {
    if (gameFailed || gameWon) return;

    const messages = [
        "BYPASSING SECURITY...",
        "ACCESSING MAINFRAME...",
        "DISABLING FIREWALL...",
        "OVERRIDING SYSTEM...",
        "SYSTEM TAKEOVER COMPLETE."
    ];

    showScreen("endingScreen");
    get("endingTitle").textContent = "SYSTEM TAKEOVER";

    for (let i = 0; i < messages.length; i++) {
        if (gameFailed || gameWon) return;

        get("endingMessage").textContent = messages[i];
        get("progressBar").style.width =
            `${((i + 1) / messages.length) * 100}%`;

        await wait(850);
    }

    if (gameFailed || gameWon) return;

    stopTimer();
    gameWon = true;

    get("victoryMessage").classList.remove("hidden");
    get("scoreSubmission").classList.remove("hidden");
    get("endingLeaderboardButton").classList.remove("hidden");

    get("completionTime").textContent =
        formatTime(getCompletionSeconds());
}

// ==========================================
// LEADERBOARD CONNECTION
// ==========================================

async function loadLeaderboard(targetId) {
    const container = get(targetId);

    container.textContent = "LOADING SCORES...";

    if (!database) {
        container.textContent = databaseProblem ||
            "DATABASE NOT CONNECTED. CHECK YOUR SUPABASE DETAILS.";
        return;
    }

    try {
        const { data, error } = await database
            .from("leaderboard")
            .select("player_name, completion_seconds, created_at")
            .order("completion_seconds", { ascending: true })
            .order("created_at", { ascending: true })
            .limit(20);

        if (error) throw error;

        if (!data || data.length === 0) {
            container.textContent = "NO OPERATIVES REGISTERED YET.";
            return;
        }

        container.replaceChildren();

        data.forEach((player, index) => {
            const entry = document.createElement("div");
            entry.className = "leaderboard-entry";

            const rank = document.createElement("span");
            const name = document.createElement("span");
            const time = document.createElement("span");

            rank.textContent = `${index + 1}.`;
            name.textContent = player.player_name;
            time.textContent = formatTime(player.completion_seconds);

            entry.append(rank, name, time);
            container.appendChild(entry);
        });

    } catch (error) {
        console.error("Leaderboard error:", error);
        container.textContent =
            "COULD NOT LOAD SCORES. CHECK YOUR SUPABASE TABLE AND POLICIES.";
    }
}

// ==========================================
// SUBMIT SCORE
// ==========================================

get("saveScoreButton").addEventListener("click", submitScore);

async function submitScore() {
    if (!gameWon || scoreSubmitted) return;

    const name = get("playerName").value.trim();

    if (!name) {
        get("leaderboardFeedback").textContent =
            "ERROR: ENTER YOUR NAME FIRST.";
        return;
    }

    if (name.length > 20) {
        get("leaderboardFeedback").textContent =
            "NAME MUST BE 20 CHARACTERS OR LESS.";
        return;
    }

    if (!database) {
        get("leaderboardFeedback").textContent =
            databaseProblem || "DATABASE NOT CONNECTED.";
        return;
    }

    const completionSeconds = getCompletionSeconds();

    if (completionSeconds < 1 || completionSeconds > GAME_TIME) {
        get("leaderboardFeedback").textContent =
            "INVALID COMPLETION TIME.";
        return;
    }

    const button = get("saveScoreButton");

    button.disabled = true;
    button.textContent = "SUBMITTING...";

    try {
        const { error } = await database
            .from("leaderboard")
            .insert([{
                player_name: name,
                completion_seconds: completionSeconds
            }]);

        if (error) throw error;

        scoreSubmitted = true;

        
get("leaderboardFeedback").textContent =
    "SCORE SAVED. SYSTEM RESET INITIATED...";

button.textContent = "SCORE SUBMITTED";

await loadLeaderboard("leaderboardList");

// GLITCH OUT AND RETURN TO THE START
await wait(1200);

document.body.classList.add("glitch-return");

await wait(1800);

document.body.classList.remove("glitch-return");

resetGame();


    } catch (error) {
        console.error("Score submission error:", error);

        get("leaderboardFeedback").textContent =
            "SUBMISSION FAILED. CHECK THE BROWSER CONSOLE FOR DETAILS.";

        button.disabled = false;
        button.textContent = "SUBMIT SCORE";
    }
}

// ==========================================
// LEADERBOARD NAVIGATION
// ==========================================

get("viewLeaderboardButton").addEventListener("click", async () => {
    showScreen("leaderboardScreen");
    await loadLeaderboard("leaderboardList");
});

get("endingLeaderboardButton").addEventListener("click", async () => {
    showScreen("leaderboardScreen");
    await loadLeaderboard("leaderboardList");
});

get("leaderboardBackButton").addEventListener("click", () => {
    if (gameWon) {
        showScreen("endingScreen");
    } else {
        showScreen("introScreen");
    }
});

// ==========================================
// INITIAL SCREEN
// ==========================================

showScreen("introScreen");
