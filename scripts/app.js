import { ChessController } from "./controllers/ChessController.js";

const controller = new ChessController();

controller.SetupPromotionButtons();

const menu = document.getElementById("menu");
const game = document.getElementById("game");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const menuButton = document.getElementById("menuButton");

const endScreen = document.getElementById("end-screen");
const playAgainButton = document.getElementById("play-again");
const endMenuButton = document.getElementById("end-menu");

const gameMode = document.getElementById("game-mode");
const colorSetting = document.getElementById("color-setting");
const difficultySetting = document.getElementById("difficulty-setting");

const playerColor = document.getElementById("player-color");
const aiDifficulty = document.getElementById("ai-difficulty");

const timeControl = document.getElementById("time-control");
const customTimeSetting = document.getElementById("custom-time-setting");
const customTime = document.getElementById("custom-time");

const boardTheme = document.getElementById("board-theme");

let lastOptions = {};

function UpdateMenuOptions() {

    const againstComputer = gameMode.value === "computer";

    colorSetting.style.display = againstComputer ? "flex" : "none";
    difficultySetting.style.display = againstComputer ? "flex" : "none";
}

function UpdateTimeOptions() {

    customTimeSetting.style.display =
        timeControl.value === "custom" ? "flex" : "none";
}

function GetGameOptions() {

    let minutes = Number(timeControl.value);

    if (timeControl.value === "custom") {
        minutes = Number(customTime.value);
    }

    if (!Number.isFinite(minutes) || minutes < 0) {
        minutes = 5;
    }

    if (minutes > 180) {
        minutes = 180;
    }

    return {
        mode: gameMode.value,
        playerColor: playerColor.value,
        difficulty: aiDifficulty.value,
        minutes: minutes,
        theme: boardTheme.value
    };
}

function ApplyTheme(theme) {

    document.body.classList.remove(
        "theme-blue",
        "theme-green",
        "theme-purple"
    );

    if (theme === "blue") {
        document.body.classList.add("theme-blue");
    }

    if (theme === "green") {
        document.body.classList.add("theme-green");
    }

    if (theme === "purple") {
        document.body.classList.add("theme-purple");
    }
}

function ApplyBoardOrientation() {

    const flipped =
        controller.mode === "computer" &&
        controller.playerColor === "black";

    document.body.classList.toggle(
        "black-perspective",
        flipped
    );

    const rankCoordinates = document.getElementById("rank-coordinates");
    const fileCoordinates = document.getElementById("file-coordinates");

    const ranks = flipped
        ? [1, 2, 3, 4, 5, 6, 7, 8]
        : [8, 7, 6, 5, 4, 3, 2, 1];

    const files = flipped
        ? ["h", "g", "f", "e", "d", "c", "b", "a"]
        : ["a", "b", "c", "d", "e", "f", "g", "h"];

    rankCoordinates.innerHTML = "";
    fileCoordinates.innerHTML = "";

    for (const rank of ranks) {

        const span = document.createElement("span");
        span.textContent = rank;

        rankCoordinates.appendChild(span);
    }

    for (const file of files) {

        const span = document.createElement("span");
        span.textContent = file;

        fileCoordinates.appendChild(span);
    }

    controller.RenderCurrentBoard();
}

async function StartNewGame() {

    lastOptions = GetGameOptions();

    ApplyTheme(lastOptions.theme);

    await controller.StartGame(lastOptions);

    ApplyBoardOrientation();

    endScreen.style.display = "none";
    menu.style.display = "none";
    game.style.display = "block";
}

gameMode.addEventListener("change", UpdateMenuOptions);
timeControl.addEventListener("change", UpdateTimeOptions);

boardTheme.addEventListener("change", function() {
    ApplyTheme(boardTheme.value);
});

startButton.addEventListener("click", StartNewGame);

restartButton.addEventListener("click", async function() {

    await controller.StartGame(lastOptions);

    ApplyBoardOrientation();

    endScreen.style.display = "none";
});

menuButton.addEventListener("click", function() {

    controller.StopGame();

    menu.style.display = "block";
    game.style.display = "none";
    endScreen.style.display = "none";
});

playAgainButton.addEventListener("click", async function() {

    await controller.StartGame(lastOptions);

    ApplyBoardOrientation();

    endScreen.style.display = "none";
});

endMenuButton.addEventListener("click", function() {

    controller.StopGame();

    menu.style.display = "block";
    game.style.display = "none";
    endScreen.style.display = "none";
});

UpdateMenuOptions();
UpdateTimeOptions();
ApplyTheme(boardTheme.value);