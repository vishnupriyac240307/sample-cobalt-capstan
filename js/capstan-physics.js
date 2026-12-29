import { CONFIG } from "./config.js";

/**
 * Core Cobalt Alloy Capstan mechanics:
 * - Ratchet-driven locking & tooth indexing
 * - Anchor chain tension & hauling force calculations
 * - Independent capstan trim & rotation speed
 */

export const DEFAULT_CAPSTAN_CONFIG = Object.freeze({
  teeth: 10,
  haulSpeed: CONFIG.haulSpeed,
  sinkSpeed: CONFIG.sinkSpeed,
  tensionGainRate: CONFIG.tensionGainRate,
  tensionDecayRate: CONFIG.tensionDecayRate,
  snapThreshold: CONFIG.snapThreshold,
  trimPenaltyFactor: 0.28,
  assistHaulMultiplier: 1.55,
  assistTensionMultiplier: 0.78,
  ratchetDecayFactor: 0.45,
});

export function computeRatchetStep(angle, teeth = DEFAULT_CAPSTAN_CONFIG.teeth) {
  const twoPi = Math.PI * 2;
  const normalized = ((angle % twoPi) + twoPi) % twoPi;
  return Math.floor((normalized / twoPi) * teeth);
}

export function calculateHaulingForce(state, cfg = DEFAULT_CAPSTAN_CONFIG) {
  const weight = Math.max(0.5, state.relic?.weight ?? 1);
  const trimImbalance = Math.abs(state.capstanTrim ?? 0);
  const trimEfficiency = 1 - trimImbalance * cfg.trimPenaltyFactor;
  const assistActive = Boolean(state.bargeAssist && state.bargeEnergy > 0 && state.hauling);
  const assistBoost = assistActive ? cfg.assistHaulMultiplier : 1;

  const force = state.hauling ? (cfg.haulSpeed * assistBoost * trimEfficiency) / weight : 0;
  return {
    force,
    trimEfficiency,
    assistActive,
    netDepthDeltaPerSec: state.hauling
      ? -force
      : state.ratchetLocked
      ? 0
      : cfg.sinkSpeed * weight * (state.easing ? 1.45 : 1),
  };
}

export function calculateTensionDelta(state, cfg = DEFAULT_CAPSTAN_CONFIG) {
  const weight = Math.max(0.5, state.relic?.weight ?? 1);
  const trimImbalance = Math.abs(state.capstanTrim ?? 0);
  const assistActive = Boolean(state.bargeAssist && state.bargeEnergy > 0 && state.hauling);

  if (state.hauling) {
    const assistFactor = assistActive ? cfg.assistTensionMultiplier : 1;
    const imbalanceStress = 1 + trimImbalance * 0.22;
    return cfg.tensionGainRate * weight * assistFactor * imbalanceStress;
  }

  if (state.ratchetLocked) {
    return -cfg.tensionDecayRate * cfg.ratchetDecayFactor;
  }

  const easeFactor = state.easing ? 1.65 : 1;
  return -cfg.tensionDecayRate * easeFactor;
}

export function calculateRotationDelta(state, cfg = DEFAULT_CAPSTAN_CONFIG) {
  const assistActive = Boolean(state.bargeAssist && state.bargeEnergy > 0 && state.hauling);
  if (state.hauling) {
    return 4.4 * (assistActive ? cfg.assistHaulMultiplier : 1);
  }
  if (state.ratchetLocked) {
    return 0;
  }
  return -0.6 * (state.easing ? 1.45 : 1);
}

export function evaluateCapstanConfig(state, cfg = DEFAULT_CAPSTAN_CONFIG) {
  const haul = calculateHaulingForce(state, cfg);
  const tensionPerSec = calculateTensionDelta(state, cfg);
  const rotationPerSec = calculateRotationDelta(state, cfg);
  const ratchetTooth = computeRatchetStep(state.capstanAngle ?? 0, cfg.teeth);
  const safetyMargin = Math.max(0, cfg.snapThreshold - (state.tension ?? 0));
  return { ...haul, tensionPerSec, rotationPerSec, ratchetTooth, safetyMargin };
}
