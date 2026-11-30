const startButton = document.getElementById("startButton");

startButton.addEventListener("click", function() {
    document.querySelector("h1").textContent = "MISSION INITIALISED";

    document.querySelector(".subtitle").textContent =
        "Your mission begins now. Find the hidden password.";

    document.querySelector(".login-box").innerHTML = `
        <p>MISSION STATUS: ACTIVE</p>
        <p>SECURITY SYSTEM: ENGAGED</p>
        <p>3 PUZZLES DETECTED</p>
        <button onclick="beginPuzzles()">ENTER PUZZLE ROOM</button>
    `;
});

function beginPuzzles() {
    document.querySelector("h1").textContent = "PUZZLE ROOM";

    document.querySelector(".login-box").innerHTML = `
        <p>PUZZLE ROOM LOCKED</p>
        <p>PREPARE TO TEST YOUR SKILLS</p>
        <p>MORE INFORMATION COMING SOON...</p>
    `;
}
