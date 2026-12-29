import { CONFIG } from "./config.js";
import { createInitialState, resetRunState, spawnRelic } from "./state.js";

export class Game {
  constructor(renderer, ui) {
    this.renderer = renderer;
    this.ui = ui;
    this.state = createInitialState();
    this.rafId = null;
    this.lastTime = 0;
    this.fpsAccum = 0;
    this.fpsFrames = 0;

    this.boundLoop = this.loop.bind(this);
    this.bindEvents();
    this.syncUI();
  }

  bindEvents() {
    window.addEventListener("resize", () => this.renderer.resize());

    window.addEventListener("keydown", (event) => {
      if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
        event.preventDefault();
        if (this.state.mode === "playing") {
          this.state.hauling = true;
        } else if (this.state.mode === "title" || this.state.mode === "snapped") {
          this.start();
        }
      } else if (event.code === "KeyP") {
        this.togglePause();
      }
    });

    window.addEventListener("keyup", (event) => {
      if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
        this.state.hauling = false;
      }
    });

    const canvas = this.renderer.canvas;
    const setHaul = (active) => {
      if (this.state.mode === "playing") {
        this.state.hauling = active;
      }
    };

    canvas.addEventListener("pointerdown", () => setHaul(true));
    window.addEventListener("pointerup", () => setHaul(false));
    window.addEventListener("pointercancel", () => setHaul(false));

    this.ui.startBtn.addEventListener("click", () => this.start());
  }

  start() {
    resetRunState(this.state);
    this.ui.overlay.classList.remove("visible");
    this.ui.pauseBanner.classList.add("hidden");
    this.syncUI();
  }

  togglePause() {
    if (this.state.mode === "playing") {
      this.state.mode = "paused";
      this.state.hauling = false;
      this.ui.pauseBanner.classList.remove("hidden");
    } else if (this.state.mode === "paused") {
      this.state.mode = "playing";
      this.ui.pauseBanner.classList.add("hidden");
      this.lastTime = performance.now();
    }
  }

  beginLoop() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.boundLoop);
  }

  loop(now) {
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0), CONFIG.maxDelta);

    this.fpsAccum += rawDt;
    this.fpsFrames += 1;
    if (this.fpsAccum >= 0.5) {
      this.state.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    if (this.state.mode !== "paused") {
      this.update(dt);
    }

    this.renderer.render(this.state);
    this.syncUI();
    this.rafId = requestAnimationFrame(this.boundLoop);
  }

  update(dt) {
    this.state.elapsed += dt;

    // Ambient bubble rise
    for (const b of this.state.bubbles) {
      b.y -= b.speed * dt;
      if (b.y < 0) {
        b.y = 1;
        b.x = Math.random();
      }
    }

    // Shifting deep-crust currents
    const currentBoost = this.state.hauling ? 1.45 : 1.0;
    for (const c of this.state.currents) {
      c.offset += c.speed * currentBoost * dt * 0.22;
      if (c.offset > 1.35) {
        c.offset = -c.length - 0.15;
      }
    }

    // Rising cobalt mineral sparks
    for (const s of this.state.cobaltSparks) {
      s.y -= s.speedY * dt;
      if (s.y < 0.05) {
        s.y = 0.98;
      }
    }

    if (this.state.mode !== "playing") {
      this.state.capstanAngle += dt * 0.25;
      return;
    }

    const weight = this.state.relic.weight;
    if (this.state.hauling) {
      this.state.depth = Math.max(0, this.state.depth - (CONFIG.haulSpeed / weight) * dt);
      this.state.tension = Math.min(
        CONFIG.snapThreshold,
        this.state.tension + CONFIG.tensionGainRate * weight * dt
      );
      this.state.capstanAngle += dt * 4.4;
    } else {
      this.state.depth = Math.min(
        CONFIG.cableMaxDepth,
        this.state.depth + CONFIG.sinkSpeed * weight * dt
      );
      this.state.tension = Math.max(0, this.state.tension - CONFIG.tensionDecayRate * dt);
      this.state.capstanAngle -= dt * 0.6;
    }

    if (this.state.tension >= CONFIG.snapThreshold) {
      this.state.mode = "snapped";
      this.state.hauling = false;
      this.showOverlay("CABLE SNAPPED", `Recovered ${this.state.relicRecoveredCount} relic(s) for ${this.state.score} pts.`, "RETRY");
      return;
    }

    if (this.state.depth <= 0.1) {
      this.state.score += this.state.relic.value;
      this.state.relicRecoveredCount += 1;
      this.state.depth = 68 + Math.min(40, this.state.relicRecoveredCount * 5);
      this.state.tension = Math.max(0, this.state.tension - 28);
      this.state.relic = spawnRelic(this.state.relicRecoveredCount);
    }
  }

  showOverlay(title, subtitle, buttonText) {
    const card = this.ui.overlay.querySelector(".overlay-card");
    card.querySelector("h1").textContent = title;
    card.querySelector(".subtitle").textContent = subtitle;
    this.ui.startBtn.textContent = buttonText;
    this.ui.overlay.classList.add("visible");
  }

  syncUI() {
    this.ui.score.textContent = String(this.state.score);
    this.ui.tension.textContent = `${Math.round(this.state.tension)}%`;
    this.ui.depth.textContent = `${Math.round(this.state.depth)}m`;
    this.ui.fps.textContent = this.state.fps > 0 ? String(this.state.fps) : "--";
  }
}
