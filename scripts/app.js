import { ChessController } from "./controllers/ChessController.js";

const controller = new ChessController();

const menu = document.getElementById("menu");
const game = document.getElementById("game");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const menuButton = document.getElementById("menuButton");

startButton.addEventListener("click", async function() {
    await controller.StartGame();

    menu.style.display = "none";
    game.style.display = "block";
});

restartButton.addEventListener("click", function() {
    controller.StartGame();
});

menuButton.addEventListener("click", function() {
    menu.style.display = "block";
    game.style.display = "none";
});