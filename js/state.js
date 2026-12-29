import { CONFIG } from "./config.js";

export function createInitialState() {
  return {
    mode: "title", // "title" | "playing" | "paused" | "snapped"
    elapsed: 0,
    score: 0,
    depth: 65,
    tension: 0,
    capstanAngle: 0,
    hauling: false,
    relicRecoveredCount: 0,
    relic: {
      weight: 1.0,
      hue: 42,
      value: 100,
      swayPhase: 0,
    },
    bubbles: createBubbles(CONFIG.bubbleCount),
    fps: 0,
  };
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
  state.hauling = false;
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
