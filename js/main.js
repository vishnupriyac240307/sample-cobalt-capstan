import { Renderer } from "./renderer.js";
import { Game } from "./game.js";

const canvas = document.getElementById("game-canvas");
const ui = {
  score: document.getElementById("hud-score"),
  tension: document.getElementById("hud-tension"),
  depth: document.getElementById("hud-depth"),
  fps: document.getElementById("hud-fps"),
  overlay: document.getElementById("overlay"),
  startBtn: document.getElementById("start-btn"),
  pauseBanner: document.getElementById("pause-banner"),
};

const renderer = new Renderer(canvas);
const game = new Game(renderer, ui);
game.beginLoop();
