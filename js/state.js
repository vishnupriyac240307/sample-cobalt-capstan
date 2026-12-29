import { CONFIG } from "./config.js";
import { createBargeState } from "./barge-physics.js";
import { createEnvironmentState } from "./hazards.js";

export function createInitialState() {
  return {
    mode: "title", // "title" | "playing" | "paused" | "snapped" | "won" | "won_next"
    level: 1,
    elapsed: 0,
    score: 0,
    depth: 65,
    tension: 0,
    capstanAngle: 0,
    capstanTrim: 0, // -1 (left) to +1 (right)
    hauling: false,
    easing: false,
    ratchetLocked: false,
    bargeAssist: false,
    bargeEnergy: 100,
    bargeHealth: 100,
    lastCollision: null,
    controls: {
      left: false,
      right: false,
      slack: false,
    },
    relicRecoveredCount: 0,
    relic: {
      weight: 1.0,
      hue: 42,
      value: 100,
      swayPhase: 0,
    },
    bubbles: createBubbles(CONFIG.bubbleCount),
    currents: createCurrents(CONFIG.currentCount),
    cobaltSparks: createCobaltSparks(CONFIG.cobaltSparkCount),
    barges: {
      left: createBargeState(-1),
      right: createBargeState(1),
    },
    env: createEnvironmentState(),
    fps: 0,
  };
}

function createCurrents(count) {
  const currents = [];
  for (let i = 0; i < count; i++) {
    currents.push({
      y: 0.1 + (i / count) * 0.82,
      phase: Math.random() * Math.PI * 2,
      speed: 0.25 + Math.random() * 0.45,
      length: 0.18 + Math.random() * 0.26,
      offset: Math.random(),
      alpha: 0.08 + Math.random() * 0.12,
      width: 1.5 + Math.random() * 2.2,
    });
  }
  return currents;
}

function createCobaltSparks(count) {
  const sparks = [];
  for (let i = 0; i < count; i++) {
    const onLeft = i % 2 === 0;
    sparks.push({
      x: onLeft ? 0.02 + Math.random() * 0.16 : 0.82 + Math.random() * 0.16,
      y: 0.18 + Math.random() * 0.78,
      radius: 1 + Math.random() * 2.2,
      speedY: 0.015 + Math.random() * 0.035,
      driftPhase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55,
    });
  }
  return sparks;
}

function createBubbles(count) {
  const bubbles = [];
  for (let i = 0; i < count; i++) {
    bubbles.push({
      x: Math.random(),
      y: Math.random(),
      radius: 1.5 + Math.random() * 3.5,
      speed: 0.03 + Math.random() * 0.06,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.14 + Math.random() * 0.25,
    });
  }
  return bubbles;
}

export function resetRunState(state) {
  state.mode = "playing";
  state.score = 0;
  state.depth = 70;
  state.tension = 0;
  state.capstanTrim = 0;
  state.hauling = false;
  state.easing = false;
  state.ratchetLocked = false;
  state.bargeAssist = false;
  state.bargeEnergy = 100;
  state.bargeHealth = 100;
  state.lastCollision = null;
  state.controls = { left: false, right: false, slack: false };
  state.relicRecoveredCount = 0;
  state.relic = spawnRelic(0);
}

export function spawnRelic(recoveredCount) {
  const tier = Math.min(recoveredCount, 8);
  return {
    weight: 0.9 + tier * 0.12 + Math.random() * 0.25,
    hue: (36 + tier * 18) % 360,
    value: 100 + tier * 50,
    swayPhase: Math.random() * Math.PI * 2,
  };
}
