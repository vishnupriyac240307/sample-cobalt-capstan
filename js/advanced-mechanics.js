/**
 * Advanced Cobalt Capstan mechanics:
 * - Synchronized dual capstan rotation
 * - Temporary chain reinforcement
 * - Precision ratchet locking
 * - Emergency tension release
 */

export function isDualCapstanSynced(state, tolerance = 0.15) {
  return Math.abs(state.capstanTrim ?? 0) <= tolerance;
}

export function getSyncBonus(state) {
  return isDualCapstanSynced(state)
    ? { synced: true, haulMultiplier: 1.18, tensionMultiplier: 0.88 }
    : { synced: false, haulMultiplier: 1.0, tensionMultiplier: 1.0 };
}

export function activateChainReinforcement(mech, duration = 4.0) {
  if ((mech.reinforceCooldown ?? 0) > 0) return false;
  mech.reinforceActive = true;
  mech.reinforceTimer = duration;
  mech.reinforceCooldown = 12.0;
  return true;
}

export function updateReinforcement(mech, dt) {
  if (mech.reinforceTimer > 0) {
    mech.reinforceTimer = Math.max(0, mech.reinforceTimer - dt);
    if (mech.reinforceTimer === 0) mech.reinforceActive = false;
  }
  if (mech.reinforceCooldown > 0) {
    mech.reinforceCooldown = Math.max(0, mech.reinforceCooldown - dt);
  }
}

export function evaluatePrecisionRatchet(tension, ratchetLocked) {
  if (!ratchetLocked) return { perfect: false, decayBoost: 1.0 };
  const inWindow = tension >= 55 && tension <= 80;
  return {
    perfect: inWindow,
    decayBoost: inWindow ? 1.85 : 1.0,
  };
}

export function triggerEmergencyRelease(state) {
  const droppedTension = Math.min(state.tension, 42);
  state.tension = Math.max(0, state.tension - droppedTension);
  // Meaningful consequence: slight depth slip when dumping tension
  state.depth = Math.min(120, state.depth + 8);
  return { droppedTension, depthSlip: 8 };
}
