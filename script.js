// PROJECT: LOCKDOWN
// Main game logic

const screens = [
    "introScreen",
    "missionScreen",
    "puzzleScreen",
    "passwordScreen",
    "gameScreen",
    "finalScreen",
    "endingScreen"
];

function showScreen(screenId) {
    screens.forEach(id => {
        document.getElementById(id).classList.add("hidden");
    });

    document.getElementById(screenId).classList.remove("hidden");
}

function normalise(text) {
    return text.trim().toLowerCase().replace(/\s+/g, " ");
}

// MISSION INTRODUCTION

document.getElementById("startButton").addEventListener("click", () => {
    showScreen("missionScreen");
});

document.getElementById("enterPuzzleButton").addEventListener("click", () => {
    showScreen("puzzleScreen");
});

// THREE SECURITY PUZZLES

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

let currentPuzzle = 0;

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
    const answer = normalise(document.getElementById("puzzleAnswer").value);
    const feedback = document.getElementById("puzzleFeedback");

    if (!answer) {
        feedback.textContent = "ERROR: ENTER AN ANSWER.";
        return;
    }

    if (answer === puzzles[currentPuzzle].answer) {
        feedback.textContent = "ACCESS GRANTED. CLUE ACCEPTED.";

        currentPuzzle++;

        if (currentPuzzle === puzzles.length) {
            setTimeout(() => {
                document.getElementById("revealedPassword").textContent = "OVERRIDE";
                showScreen("passwordScreen");
            }, 900);
        } else {
            setTimeout(displayPuzzle, 900);
        }
    } else {
        feedback.textContent = "ACCESS DENIED. TRY AGAIN.";
    }
});

document.getElementById("puzzleAnswer").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("submitPuzzleButton").click();
    }
});

// PASSWORD SECURITY

document.getElementById("unlockButton").addEventListener("click", () => {
    const answer = normalise(document.getElementById("passwordInput").value);
    const feedback = document.getElementById("passwordFeedback");

    if (answer === "override") {
        feedback.textContent = "PASSWORD ACCEPTED. SECRET GAME UNLOCKED.";

        setTimeout(() => {
            showScreen("gameScreen");
        }, 900);
    } else {
        feedback.textContent = "INCORRECT PASSWORD. ACCESS DENIED.";
    }
});

document.getElementById("passwordInput").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("unlockButton").click();
    }
});

// MEMORY PROTOCOL

const memoryLevels = [
    {
        words: ["ORBIT", "SHADOW", "CIPHER"],
        delay: 1000
    },
    {
        words: ["VECTOR", "PHANTOM", "SIGNAL", "MATRIX"],
        delay: 700
    },
    {
        words: ["QUANTUM", "FRACTURE", "NEBULA", "ENCRYPT", "OVERRIDE"],
        delay: 450
    }
];

let currentLevel = 0;
let memoryRunning = false;

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function startMemoryLevel() {
    if (memoryRunning) return;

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

    for (const word of level.words) {
        wordDisplay.textContent = word;
        await wait(level.delay);
        wordDisplay.textContent = "••••••••";
        await wait(180);
    }

    wordDisplay.textContent = "TIME'S UP";
    message.textContent = "Type every word in the correct order, separated by spaces.";

    answerArea.classList.remove("hidden");
    document.getElementById("memoryAnswer").value = "";
    document.getElementById("memoryAnswer").focus();

    memoryRunning = false;
}

document.getElementById("startGameButton").addEventListener("click", startMemoryLevel);

document.getElementById("submitMemoryButton").addEventListener("click", () => {
    if (memoryRunning) return;

    const answer = normalise(document.getElementById("memoryAnswer").value)
        .toUpperCase();

    const correctAnswer = memoryLevels[currentLevel].words.join(" ");

    const message = document.getElementById("gameMessage");

    if (answer !== correctAnswer) {
        message.textContent = "INCORRECT SEQUENCE. TRY THIS LEVEL AGAIN.";
        return;
    }

    message.textContent = "SEQUENCE ACCEPTED. LEVEL COMPLETE.";

    document.getElementById("gameAnswerArea").classList.add("hidden");

    currentLevel++;

    if (currentLevel === memoryLevels.length) {
        document.getElementById("wordDisplay").textContent = "PROTOCOL COMPLETE";
        message.textContent = "ALL MEMORY LEVELS COMPLETED.";

        setTimeout(() => {
            showFinalClue();
        }, 1200);
    } else {
        document.getElementById("gameLevel").textContent =
            `LEVEL ${currentLevel + 1} OF ${memoryLevels.length}`;

        document.getElementById("wordDisplay").textContent = "LEVEL COMPLETE";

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

// FINAL SECURITY TEST

function showFinalClue() {
    document.getElementById("finalQuestion").textContent =
        "What word describes taking control of a computer system?";

    document.getElementById("finalAnswer").value = "";
    document.getElementById("finalFeedback").textContent = "";

    showScreen("finalScreen");
}

document.getElementById("finalSubmitButton").addEventListener("click", () => {
    const answer = normalise(document.getElementById("finalAnswer").value);
    const feedback = document.getElementById("finalFeedback");

    if (answer === "takeover") {
        feedback.textContent = "FINAL SECURITY LAYER BYPASSED.";

        setTimeout(startEnding, 1000);
    } else {
        feedback.textContent = "ACCESS DENIED. THINK AGAIN.";
    }
});

document.getElementById("finalAnswer").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("finalSubmitButton").click();
    }
});

// CINEMATIC SYSTEM TAKEOVER

async function startEnding() {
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
        message.textContent = stages[i];
        bar.style.width = `${(i + 1) * 20}%`;

        await wait(1200);
    }

    title.textContent = "ACCESS GRANTED";
    message.textContent = "YOU HAVE SUCCESSFULLY TAKEN CONTROL.";
    victory.classList.remove("hidden");
}

