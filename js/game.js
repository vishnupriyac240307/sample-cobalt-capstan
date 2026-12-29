import { CONFIG } from "./config.js";
import { createInitialState, resetRunState, spawnRelic } from "./state.js";
import {
  calculateHaulingForce,
  calculateTensionDelta,
  calculateRotationDelta,
} from "./capstan-physics.js";
import { applyChainForceToBarge, BARGE_CONFIG } from "./barge-physics.js";
import { updateEnvironment, getEnvironmentTensionBias } from "./hazards.js";
import { evaluateAllCollisions } from "./collisions.js";
import { getLevelConfig, checkLevelOutcome } from "./levels.js";
import { loadProgress, saveProgress, isLevelUnlocked, completeLevel } from "./progress.js";

export class Game {
  constructor(renderer, ui) {
    this.renderer = renderer;
    this.ui = ui;
    this.state = createInitialState();
    this.progress = loadProgress();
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
      if (event.repeat && (event.code === "KeyP" || event.code === "KeyR")) {
        return;
      }

      if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
        event.preventDefault();
        if (this.state.mode === "playing") {
          this.state.hauling = true;
        } else if (this.state.mode === "title" || this.state.mode === "snapped" || this.state.mode === "won" || this.state.mode === "won_next") {
          this.start();
        }
      } else if (event.code === "ArrowDown" || event.code === "KeyS") {
        event.preventDefault();
        if (this.state.mode === "playing") {
          this.state.controls.slack = true;
        }
      } else if (event.code === "ArrowLeft" || event.code === "KeyA" || event.code === "KeyQ") {
        event.preventDefault();
        if (this.state.mode === "playing") {
          this.state.controls.left = true;
        }
      } else if (event.code === "ArrowRight" || event.code === "KeyD" || event.code === "KeyE") {
        event.preventDefault();
        if (this.state.mode === "playing") {
          this.state.controls.right = true;
        }
      } else if (event.code === "KeyR") {
        if (this.state.mode === "playing") {
          this.state.ratchetLocked = !this.state.ratchetLocked;
        }
      } else if (event.code === "KeyB" || event.code === "ShiftLeft" || event.code === "ShiftRight") {
        if (this.state.mode === "playing") {
          this.state.bargeAssist = true;
        }
      } else if (event.code === "KeyP") {
        this.togglePause();
      }
    });

    window.addEventListener("keyup", (event) => {
      if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
        this.state.hauling = false;
      } else if (event.code === "ArrowDown" || event.code === "KeyS") {
        this.state.controls.slack = false;
      } else if (event.code === "ArrowLeft" || event.code === "KeyA" || event.code === "KeyQ") {
        this.state.controls.left = false;
      } else if (event.code === "ArrowRight" || event.code === "KeyD" || event.code === "KeyE") {
        this.state.controls.right = false;
      } else if (event.code === "KeyB" || event.code === "ShiftLeft" || event.code === "ShiftRight") {
        this.state.bargeAssist = false;
      }
    });

    const canvas = this.renderer.canvas;
    const setHaul = (active) => {
      if (this.state.mode === "playing") {
        this.state.hauling = active;
      }
    };

    canvas.addEventListener("pointerdown", (event) => {
      if (this.state.mode !== "playing") return;
      if (event.button === 2) {
        this.state.ratchetLocked = !this.state.ratchetLocked;
      } else {
        setHaul(true);
      }
    });
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    window.addEventListener("pointerup", () => setHaul(false));
    window.addEventListener("pointercancel", () => setHaul(false));

    // Wheel adjusts capstan trim with safe mechanical limits
    canvas.addEventListener(
      "wheel",
      (event) => {
        if (this.state.mode !== "playing") return;
        event.preventDefault();
        const delta = Math.sign(event.deltaY) * 0.14;
        this.state.capstanTrim = Math.max(-1, Math.min(1, this.state.capstanTrim + delta));
      },
      { passive: false }
    );

    this.ui.startBtn.addEventListener("click", () => this.start());

    const levelButtons = document.querySelectorAll(".level-btn");
    levelButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const lvl = Number(btn.dataset.level);
        if (isLevelUnlocked(this.progress, lvl)) {
          this.state.level = lvl;
          this.start(lvl);
        }
      });
    });
    this.refreshLevelButtons();
  }

  refreshLevelButtons() {
    const buttons = document.querySelectorAll(".level-btn");
    buttons.forEach((btn) => {
      const lvl = Number(btn.dataset.level);
      const unlocked = isLevelUnlocked(this.progress, lvl);
      btn.disabled = !unlocked;
      btn.classList.toggle("active", this.state.level === lvl);
      btn.classList.toggle("completed", Boolean(this.progress.completed[lvl]));
    });
  }

  start(forcedLevel = null) {
    let nextLevel =
      forcedLevel ??
      (this.state.mode === "won_next"
        ? Math.min(4, (this.state.level || 1) + 1)
        : this.state.mode === "won"
        ? 1
        : this.state.level || 1);

    if (!isLevelUnlocked(this.progress, nextLevel)) {
      nextLevel = this.progress.unlockedMax || 1;
    }

    resetRunState(this.state);
    this.state.level = nextLevel;
    this.ui.overlay.classList.remove("visible");
    this.ui.pauseBanner.classList.add("hidden");
    this.refreshLevelButtons();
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

    // Independent capstan rotation trim with safe [-1, 1] restriction
    if (this.state.controls.left && !this.state.controls.right) {
      this.state.capstanTrim = Math.max(-1, this.state.capstanTrim - dt * 1.8);
    } else if (this.state.controls.right && !this.state.controls.left) {
      this.state.capstanTrim = Math.min(1, this.state.capstanTrim + dt * 1.8);
    }

    // Barge assist energy management
    const assistActive = this.state.bargeAssist && this.state.bargeEnergy > 0 && this.state.hauling;
    if (assistActive) {
      this.state.bargeEnergy = Math.max(0, this.state.bargeEnergy - dt * 36);
    } else {
      this.state.bargeEnergy = Math.min(100, this.state.bargeEnergy + dt * 20);
    }

    this.state.easing = this.state.controls.slack && !this.state.hauling;

    const lvl = getLevelConfig(this.state.level);
    const haul = calculateHaulingForce(this.state);
    const depthRatio = this.state.depth / CONFIG.cableMaxDepth;
    updateEnvironment(this.state.env, this.state.elapsed, depthRatio, dt, lvl.id);

    if (lvl.currentMultiplier) {
      this.state.env.currentForce = Math.max(
        -1,
        Math.min(1, this.state.env.currentForce * lvl.currentMultiplier)
      );
    }

    if (!lvl.tremorsEnabled) {
      this.state.env.tremorWarning = false;
      this.state.env.tremorActive = false;
      this.state.env.tremorIntensity = 0;
    }

    const tensionDelta =
      calculateTensionDelta(this.state) +
      (this.state.hauling ? getEnvironmentTensionBias(this.state.env) : 0);
    const rotationDelta = calculateRotationDelta(this.state);

    this.state.depth = Math.max(
      0,
      Math.min(CONFIG.cableMaxDepth, this.state.depth + haul.netDepthDeltaPerSec * dt)
    );
    this.state.tension = Math.max(
      0,
      Math.min(CONFIG.snapThreshold, this.state.tension + tensionDelta * dt)
    );
    this.state.capstanAngle += rotationDelta * dt;

    // Indirect barge motion: driven by chain tension + shifting currents
    const tensionRatio = this.state.tension / CONFIG.snapThreshold;
    const bargeCfg = {
      ...BARGE_CONFIG,
      waterDrag: BARGE_CONFIG.waterDrag * this.state.env.waterDragFactor,
      wallNormalAngleDeg: lvl.wallNormalAngleDeg ?? BARGE_CONFIG.wallNormalAngleDeg,
    };
    const currentPush = lvl.currentMultiplier ? 12 * lvl.currentMultiplier : 12;
    applyChainForceToBarge(this.state.barges.left, tensionRatio, this.state.hauling, dt, bargeCfg);
    this.state.barges.left.vx += this.state.env.currentForce * currentPush * dt;
    if (lvl.activeBarges > 1) {
      applyChainForceToBarge(this.state.barges.right, tensionRatio, this.state.hauling, dt, bargeCfg);
      this.state.barges.right.vx += this.state.env.currentForce * currentPush * dt;
    }

    const collision = evaluateAllCollisions(this.state, dt);
    this.state.lastCollision = collision;
    if (collision.bargeDamage > 0) {
      this.state.bargeHealth = Math.max(0, this.state.bargeHealth - collision.bargeDamage);
    }

    const outcome = checkLevelOutcome(this.state, collision);
    if (outcome.status !== "playing") {
      if (outcome.status === "win" || outcome.status === "win_next") {
        this.progress = completeLevel(this.progress, this.state.level, this.state.score);
        saveProgress(this.progress);
        this.refreshLevelButtons();
      }
      this.state.mode =
        outcome.status === "win_next"
          ? "won_next"
          : outcome.status === "win"
          ? "won"
          : "snapped";
      this.state.hauling = false;
      this.showOverlay(outcome.title, outcome.subtitle, outcome.button);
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
