/**
 * Three Bonus Playable Stages for Cobalt Capstan:
 * - Stage 7: Magnetic Minefield
 * - Stage 8: Broken Ratchet Works
 * - Stage 9: Cobalt Abyss
 */

export const BONUS_STAGES = Object.freeze([
  Object.freeze({
    id: 7,
    name: "Magnetic Minefield",
    targetRelics: 14,
    tremorsEnabled: true,
    extremeTremors: true,
    rotatingBumpers: true,
    currentMultiplier: 2.4,
    wallNormalAngleDeg: 52,
    bonusReward: 500,
  }),
  Object.freeze({
    id: 8,
    name: "Broken Ratchet Works",
    targetRelics: 16,
    tremorsEnabled: true,
    unstableGears: true,
    ratchetWear: 0.6,
    currentMultiplier: 2.55,
    wallNormalAngleDeg: 56,
    bonusReward: 750,
  }),
  Object.freeze({
    id: 9,
    name: "Cobalt Abyss",
    targetRelics: 18,
    tremorsEnabled: true,
    extremeTremors: true,
    rotatingBumpers: true,
    unstableGears: true,
    branchingRoutes: true,
    currentMultiplier: 2.85,
    wallNormalAngleDeg: 60,
    bonusReward: 1000,
  }),
]);

export function getBonusStage(stageId) {
  return BONUS_STAGES.find((s) => s.id === stageId) ?? null;
}

export function isBonusStageUnlocked(unlockedMax, stageId) {
  return stageId >= 7 && stageId <= 9 && stageId <= unlockedMax;
}

export function checkBonusStageOutcome(stageId, relicCount, score, chainBroken, bargeHealth = 100) {
  const stage = getBonusStage(stageId);
  if (!stage) return { status: "playing" };

  if (chainBroken || bargeHealth <= 0) {
    return {
      status: "lose",
      title: `${stage.name.toUpperCase()} — FAILED`,
      subtitle: `Recovered ${relicCount}/${stage.targetRelics} relics (${score} pts).`,
      button: `RETRY ${stage.name.toUpperCase()}`,
    };
  }

  if (relicCount >= stage.targetRelics) {
    return {
      status: stageId < 9 ? "win_next" : "win",
      title: `${stage.name.toUpperCase()} CLEARED`,
      subtitle: `Bonus reward: +${stage.bonusReward} pts! Total: ${score + stage.bonusReward} pts.`,
      button: stageId < 9 ? "NEXT BONUS STAGE" : "PLAY AGAIN",
      reward: stage.bonusReward,
    };
  }

  return { status: "playing" };
}
