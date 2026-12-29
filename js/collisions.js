import { CONFIG } from "./config.js";
import { BARGE_CONFIG, resolveBumperRebound } from "./barge-physics.js";

/**
 * Collision detection & response for barges, chains, capstan machinery,
 * angled bumper walls, mining structures, and environmental hazards.
 */

export function checkBargeBumperCollision(barge, cfg = BARGE_CONFIG) {
  const impactSpeed = Math.abs(barge.vx);
  const hitWall = resolveBumperRebound(barge, cfg);
  if (!hitWall) {
    return { hit: false, damage: 0, impactSpeed: 0 };
  }

  // Only high-speed impacts inflict structural damage
  const damage = impactSpeed > 18 ? Math.round((impactSpeed - 18) * 0.45) : 0;
  return { hit: true, damage, impactSpeed };
}

export function checkChainBreakCondition(state, env) {
  if (state.tension >= CONFIG.snapThreshold) {
    return { broken: true, reason: "OVERLOAD" };
  }

  // Extreme magnetic tremor + near-max tension can snap the anchor chain early
  if (env?.tremorActive && state.tension >= CONFIG.snapThreshold * 0.94 && state.hauling) {
    return { broken: true, reason: "TREMOR_SNAP" };
  }

  return { broken: false, reason: null };
}

export function evaluateAllCollisions(state, dt) {
  const left = checkBargeBumperCollision(state.barges.left);
  const right = checkBargeBumperCollision(state.barges.right);
  const chain = checkChainBreakCondition(state, state.env);

  let bargeDamage = left.damage + right.damage;

  // Environmental hazard wear during active magnetic tremor at high tension
  let hazardHit = false;
  if (state.env?.tremorActive && state.tension > CONFIG.snapThreshold * 0.65) {
    bargeDamage += 6 * dt;
    hazardHit = true;
  }

  return {
    bumperHit: left.hit || right.hit,
    chainBroken: chain.broken,
    chainBreakReason: chain.reason,
    bargeDamage,
    hazardHit,
  };
}
