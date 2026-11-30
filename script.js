// ==========================================
// PROJECT: LOCKDOWN
// Complete game system
// ==========================================

const screens = [
    "introScreen",
    "missionScreen",
    "puzzleScreen",
    "passwordScreen",
    "gameScreen",
    "finalScreen",
    "endingScreen"
];

let currentPuzzle = 0;
let currentLevel = 0;
let memoryRunning = false;
let gameFailed = false;

// ------------------------------------------
// SCREEN MANAGEMENT
// ------------------------------------------

function showScreen(screenId) {
    screens.forEach(id => {
        document.getElementById(id).classList.add("hidden");
    });

    document.getElementById(screenId).classList.remove("hidden");
}

function normalise(text) {
    return text.trim().toLowerCase().replace(/\s+/g, " ");
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ------------------------------------------
// RESTART SYSTEM
// Any mistake resets the entire mission.
// ------------------------------------------

function failMission(message) {
    if (gameFailed) return;

    gameFailed = true;

    const feedback = document.getElementById(message.element);
    feedback.textContent = message.text;

    setTimeout(() => {
        resetGame();
    }, 1800);
}

function resetGame() {
    currentPuzzle = 0;
    currentLevel = 0;
    memoryRunning = false;
    gameFailed = false;

    // Clear all answers and feedback
    document.getElementById("puzzleAnswer").value = "";
    document.getElementById("passwordInput").value = "";
    document.getElementById("memoryAnswer").value = "";
    document.getElementById("finalAnswer").value = "";

    document.getElementById("puzzleFeedback").textContent = "";
    document.getElementById("passwordFeedback").textContent = "";
    document.getElementById("gameMessage").textContent =
        "Press start when you're ready.";
    document.getElementById("finalFeedback").textContent = "";

    document.getElementById("gameAnswerArea").classList.add("hidden");

    document.getElementById("startGameButton").disabled = false;
    document.getElementById("startGameButton").textContent =
        "START CHALLENGE";

    document.getElementById("wordDisplay").textContent = "READY?";
    document.getElementById("gameLevel").textContent = "LEVEL 1";

    document.getElementById("revealedPassword").textContent = "????????";

    document.getElementById("endingTitle").textContent = "SYSTEM TAKEOVER";
    document.getElementById("endingMessage").textContent =
        "BYPASSING SECURITY...";
    document.getElementById("victoryMessage").classList.add("hidden");
    document.getElementById("progressBar").style.width = "0%";

    showScreen("introScreen");
}

// ------------------------------------------
// MISSION INTRODUCTION
// ------------------------------------------

document.getElementById("startButton").addEventListener("click", () => {
    if (gameFailed) return;
    showScreen("missionScreen");
});

document.getElementById("enterPuzzleButton").addEventListener("click", () => {
    if (gameFailed) return;

    currentPuzzle = 0;
    displayPuzzle();
    showScreen("puzzleScreen");
});

// ------------------------------------------
// THREE SECURITY PUZZLES
// ------------------------------------------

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
    }
];

function displayPuzzle() {
    const puzzle = puzzles[currentPuzzle];

    document.getElementById("puzzleProgress").textContent =
        `PUZZLE ${currentPuzzle + 1} OF 3`;

    document.getElementById("puzzleTitle").textContent = puzzle.title;
    document.getElementById("puzzleQuestion").textContent = puzzle.question;
    document.getElementById("puzzleAnswer").value = "";
    document.getElementById("puzzleFeedback").textContent = "";
}

document.getElementById("submitPuzzleButton").addEventListener("click", () => {
    if (gameFailed) return;

    const answer = normalise(
        document.getElementById("puzzleAnswer").value
    );

    if (answer === puzzles[currentPuzzle].answer) {
        document.getElementById("puzzleFeedback").textContent =
            "ACCESS GRANTED. NEXT SECURITY LAYER LOADING...";

        currentPuzzle++;

        if (currentPuzzle === puzzles.length) {
            setTimeout(() => {
                if (gameFailed) return;

                document.getElementById("revealedPassword").textContent =
                    "OVERRIDE";

                showScreen("passwordScreen");
            }, 900);
        } else {
            setTimeout(() => {
                if (!gameFailed) displayPuzzle();
            }, 900);
        }
    } else {
        failMission({
            element: "puzzleFeedback",
            text: "ACCESS DENIED. MISSION FAILED. RESTARTING..."
        });
    }
});

document.getElementById("puzzleAnswer").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("submitPuzzleButton").click();
    }
});

// ------------------------------------------
// PASSWORD SECURITY
// ------------------------------------------

document.getElementById("unlockButton").addEventListener("click", () => {
    if (gameFailed) return;

    const answer = normalise(
        document.getElementById("passwordInput").value
    );

    if (answer === "override") {
        document.getElementById("passwordFeedback").textContent =
            "PASSWORD ACCEPTED. SECRET GAME UNLOCKED.";

        setTimeout(() => {
            if (gameFailed) return;
            showScreen("gameScreen");
        }, 900);
    } else {
        failMission({
            element: "passwordFeedback",
            text: "INCORRECT PASSWORD. MISSION FAILED. RESTARTING..."
        });
    }
});

document.getElementById("passwordInput").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("unlockButton").click();
    }
});

// ------------------------------------------
// SECRET MEMORY GAME
// Each level gets faster.
// ------------------------------------------

const memoryLevels = [
    {
        words: ["ORBIT", "SHADOW", "CIPHER"],
        delay: 1000
    },
    {
        words: ["VECTOR", "PHANTOM", "SIGNAL", "MATRIX"],
        delay: 650
    },
    {
        words: ["QUANTUM", "FRACTURE", "NEBULA", "ENCRYPT", "OVERRIDE"],
        delay: 400
    }
];

async function startMemoryLevel() {
    if (memoryRunning || gameFailed) return;

    memoryRunning = true;

    const startButton = document.getElementById("startGameButton");
    const wordDisplay = document.getElementById("wordDisplay");
    const message = document.getElementById("gameMessage");
    const answerArea = document.getElementById("gameAnswerArea");

    startButton.disabled = true;
    answerArea.classList.add("hidden");

    const level = memoryLevels[currentLevel];

    document.getElementById("gameLevel").textContent =
        `LEVEL ${currentLevel + 1} OF ${memoryLevels.length}`;

    message.textContent = "MEMORISE THE WORDS IN ORDER...";
    wordDisplay.textContent = "GET READY";

    await wait(1200);

    if (gameFailed) return;

    for (const word of level.words) {
        wordDisplay.textContent = word;

        await wait(level.delay);

        if (gameFailed) return;

        wordDisplay.textContent = "••••••••";

        await wait(180);

        if (gameFailed) return;
    }

    wordDisplay.textContent = "TIME'S UP";
    message.textContent =
        "Type every word in the correct order, separated by spaces.";

    answerArea.classList.remove("hidden");
    document.getElementById("memoryAnswer").value = "";
    document.getElementById("memoryAnswer").focus();

    memoryRunning = false;
}

document.getElementById("startGameButton").addEventListener("click", () => {
    startMemoryLevel();
});

document.getElementById("submitMemoryButton").addEventListener("click", () => {
    if (memoryRunning || gameFailed) return;

    const answer = normalise(
        document.getElementById("memoryAnswer").value
    ).toUpperCase();

    const correctAnswer = memoryLevels[currentLevel].words.join(" ");

    if (answer !== correctAnswer) {
        failMission({
            element: "gameMessage",
            text: "INCORRECT SEQUENCE. MISSION FAILED. RESTARTING..."
        });
        return;
    }

    document.getElementById("gameMessage").textContent =
        "SEQUENCE ACCEPTED. LEVEL COMPLETE.";

    document.getElementById("gameAnswerArea").classList.add("hidden");

    currentLevel++;

    if (currentLevel === memoryLevels.length) {
        document.getElementById("wordDisplay").textContent =
            "PROTOCOL COMPLETE";

        document.getElementById("gameMessage").textContent =
            "ALL MEMORY LEVELS COMPLETED.";

        setTimeout(() => {
            if (!gameFailed) showFinalClue();
        }, 1200);
    } else {
        document.getElementById("gameLevel").textContent =
            `LEVEL ${currentLevel + 1} OF ${memoryLevels.length}`;

        document.getElementById("wordDisplay").textContent =
            "LEVEL COMPLETE";

        const startButton = document.getElementById("startGameButton");

        startButton.textContent = "START NEXT LEVEL";
        startButton.disabled = false;
    }
});

document.getElementById("memoryAnswer").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("submitMemoryButton").click();
    }
});

// ------------------------------------------
// FINAL SECURITY TEST
// ------------------------------------------

function showFinalClue() {
    document.getElementById("finalQuestion").textContent =
        "What word describes taking control of a computer system?";

    document.getElementById("finalAnswer").value = "";
    document.getElementById("finalFeedback").textContent = "";

    showScreen("finalScreen");
}

document.getElementById("finalSubmitButton").addEventListener("click", () => {
    if (gameFailed) return;

    const answer = normalise(
        document.getElementById("finalAnswer").value
    );

    if (answer === "takeover") {
        document.getElementById("finalFeedback").textContent =
            "FINAL SECURITY LAYER BYPASSED.";

        setTimeout(() => {
            if (!gameFailed) startEnding();
        }, 1000);
    } else {
        failMission({
            element: "finalFeedback",
            text: "ACCESS DENIED. MISSION FAILED. RESTARTING..."
        });
    }
});

document.getElementById("finalAnswer").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("finalSubmitButton").click();
    }
});

// ------------------------------------------
// CINEMATIC SYSTEM TAKEOVER
// ------------------------------------------

async function startEnding() {
    if (gameFailed) return;

    showScreen("endingScreen");

    const title = document.getElementById("endingTitle");
    const message = document.getElementById("endingMessage");
    const bar = document.getElementById("progressBar");
    const victory = document.getElementById("victoryMessage");

    const stages = [
        "CONNECTING TO MAINFRAME...",
        "BYPASSING SECURITY PROTOCOLS...",
        "OVERRIDING SYSTEM CONTROLS...",
        "DISABLING LOCKDOWN...",
        "SYSTEM TAKEOVER COMPLETE."
    ];

    title.textContent = "SYSTEM TAKEOVER";
    victory.classList.add("hidden");

    bar.style.transition = "none";
    bar.style.width = "0%";

    await wait(200);

    bar.style.transition = "width 1.2s linear";

    for (let i = 0; i < stages.length; i++) {
        if (gameFailed) return;

        message.textContent = stages[i];
        bar.style.width = `${(i + 1) * 20}%`;

        await wait(1200);
    }

    if (gameFailed) return;

    title.textContent = "ACCESS GRANTED";
    message.textContent = "YOU HAVE SUCCESSFULLY TAKEN CONTROL.";

    victory.classList.remove("hidden");
}
