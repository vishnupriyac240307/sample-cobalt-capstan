/**
 * Environmental challenges for Cobalt Capstan:
 * - Shifting underground currents (affect barge movement & chain tension)
 * - Changing water resistance (dynamic drag multiplier)
 * - Unstable mining surfaces
 * - Magnetic ore tremor warning indicators (prepared for later levels)
 */

export function createEnvironmentState() {
  return {
    currentForce: 0, // -1..+1 scaled lateral force
    waterDragFactor: 1.0, // dynamic resistance multiplier
    surfaceInstability: 0, // 0..1
    tremorTimer: 14, // seconds until next magnetic ore tremor warning
    tremorWarning: false,
    tremorActive: false,
    tremorIntensity: 0,
  };
}

export function updateEnvironment(env, elapsed, depthRatio, dt, level = 1) {
  // Smoothly shifting underground current
  const baseWave = Math.sin(elapsed * 0.45) * 0.65 + Math.cos(elapsed * 0.21) * 0.35;
  env.currentForce = Math.max(-1, Math.min(1, baseWave * (0.7 + depthRatio * 0.55)));

  // Changing water resistance increases with depth and current turbulence
  env.waterDragFactor = 0.85 + depthRatio * 0.55 + Math.abs(env.currentForce) * 0.35;

  // Subtle unstable mining surface oscillation
  env.surfaceInstability = Math.max(
    0,
    Math.min(1, 0.2 + Math.abs(Math.sin(elapsed * 0.33)) * 0.5 + (level - 1) * 0.08)
  );

  // Magnetic ore tremor warning cycle (stronger on later levels)
  env.tremorTimer -= dt;
  if (env.tremorTimer <= 0) {
    env.tremorTimer = Math.max(8, 16 - level * 1.2);
  }
  env.tremorWarning = env.tremorTimer <= 3.5 && env.tremorTimer > 1.2;
  env.tremorActive = env.tremorTimer <= 1.2;
  env.tremorIntensity = env.tremorActive
    ? 0.65 + Math.sin(elapsed * 28) * 0.35
    : env.tremorWarning
    ? 0.25 + Math.abs(Math.sin(elapsed * 8)) * 0.25
    : 0;

  return env;
}

export function getEnvironmentTensionBias(env) {
  // Stronger currents and active magnetic tremors add mild tension stress
  return Math.abs(env.currentForce) * 5.5 + (env.tremorActive ? 8.0 : 0);
}
