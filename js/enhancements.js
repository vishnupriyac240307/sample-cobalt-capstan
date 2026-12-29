/**
 * Enhanced gameplay mechanics for Cobalt Capstan:
 * - Rotating bumper walls
 * - Reinforced anchor chains
 * - Temporary current surges
 * - Unstable capstan gears
 */

export function getRotatingBumperAngle(baseAngleDeg, elapsed, speed = 0.6, amplitudeDeg = 14) {
  return baseAngleDeg + Math.sin(elapsed * speed) * amplitudeDeg;
}

export function getReinforcedChainStats(isReinforced) {
  return isReinforced
    ? { tensionGainFactor: 0.68, tremorSnapImmune: true, durabilityBonus: 1.5 }
    : { tensionGainFactor: 1.0, tremorSnapImmune: false, durabilityBonus: 1.0 };
}

export function computeCurrentSurge(elapsed, baseMultiplier = 1.0) {
  const wave = Math.sin(elapsed * 0.28);
  const active = wave > 0.78;
  return {
    active,
    forceMultiplier: active ? baseMultiplier * 1.45 : baseMultiplier,
    bonusScoreMultiplier: active ? 1.25 : 1.0,
  };
}

export function computeGearInstability(tensionRatio, tremorActive) {
  if (!tremorActive && tensionRatio < 0.75) {
    return { unstable: false, slipFactor: 0 };
  }
  const slipFactor = Math.min(0.35, Math.max(0, tensionRatio - 0.65) * 0.6 + (tremorActive ? 0.12 : 0));
  return { unstable: true, slipFactor };
}
