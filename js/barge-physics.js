/**
 * Indirect rebound physics for heavy steel barges.
 * Barges ONLY accept force derived from chain tension (no direct push bypass).
 */

export const BARGE_CONFIG = Object.freeze({
  mass: 2.4,
  waterDrag: 2.8,
  restitution: 0.72,
  maxOffset: 110,
  minOffset: -110,
  wallNormalAngleDeg: 28,
});

export function createBargeState(side) {
  return {
    side, // -1 left, +1 right
    offsetX: 0,
    vx: 0,
    lastReboundSpeed: 0,
    reboundFlash: 0,
  };
}

/**
 * Computes chain-derived horizontal impulse only.
 * Direct push arguments are ignored by design.
 */
export function applyChainForceToBarge(barge, chainTensionRatio, hauling, dt, cfg = BARGE_CONFIG) {
  if (barge.reboundFlash > 0) {
    barge.reboundFlash = Math.max(0, barge.reboundFlash - dt * 2.5);
  }

  // Only active chain tension generates barge acceleration toward the shaft center
  if (hauling && chainTensionRatio > 0.02) {
    const pullDirection = -barge.side; // pulls inward toward capstan
    const force = chainTensionRatio * 140;
    barge.vx += (pullDirection * force / cfg.mass) * dt;
  }

  // Water drag damping
  const drag = Math.max(0, 1 - cfg.waterDrag * dt);
  barge.vx *= drag;
  barge.offsetX += barge.vx * dt;

  // Check angled bumper wall collision and reflect velocity
  return resolveBumperRebound(barge, cfg);
}

/**
 * Reflects a velocity vector (vx, vy) off a surface normal angle (degrees).
 */
export function computeDirectionalRebound(vx, vy, normalAngleDeg, restitution = BARGE_CONFIG.restitution) {
  const rad = (normalAngleDeg * Math.PI) / 180;
  const nx = Math.cos(rad);
  const ny = Math.sin(rad);
  const dot = vx * nx + vy * ny;
  return {
    vx: (vx - 2 * dot * nx) * restitution,
    vy: (vy - 2 * dot * ny) * restitution,
    normal: { x: nx, y: ny },
  };
}

export function resolveBumperRebound(barge, cfg = BARGE_CONFIG) {
  if (barge.offsetX > cfg.maxOffset) {
    barge.offsetX = cfg.maxOffset;
    const reflected = computeDirectionalRebound(barge.vx, 0, 180 - cfg.wallNormalAngleDeg, cfg.restitution);
    barge.vx = -Math.abs(reflected.vx);
    barge.lastReboundSpeed = Math.abs(barge.vx);
    barge.reboundFlash = 1;
    return true;
  }

  if (barge.offsetX < cfg.minOffset) {
    barge.offsetX = cfg.minOffset;
    const reflected = computeDirectionalRebound(barge.vx, 0, cfg.wallNormalAngleDeg, cfg.restitution);
    barge.vx = Math.abs(reflected.vx);
    barge.lastReboundSpeed = Math.abs(barge.vx);
    barge.reboundFlash = 1;
    return true;
  }

  return false;
}
