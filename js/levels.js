import { LEVEL_1, checkLevel1Outcome, getLevel1Hint } from "./level1.js";

/**
 * Level registry supporting Level 1 (Cobalt Extraction)
 * and Level 2 (Shifting Current Passage).
 */

export const LEVEL_2 = Object.freeze({
  id: 2,
  name: "Shifting Current Passage",
  targetRelics: 5,
  activeBarges: 2,
  tremorsEnabled: false,
  stationaryBumpers: false,
  currentMultiplier: 1.55,
  wallNormalAngleDeg: 38,
  tensionTrimBonus: 1.15,
});

export function getLevelConfig(levelId = 1) {
  return levelId === 2 ? LEVEL_2 : LEVEL_1;
}

export function getLevelHint(state) {
  if (state.level === 2) {
    if (Math.abs(state.capstanTrim) > 0.35) {
      return "Balance capstan trim (A/D or wheel) to steady both barges!";
    }
    if (state.tension > 72) {
      return "Strong current surge! Release Space or press R to lock ratchet";
    }
    return `Passage route (${state.relicRecoveredCount}/${LEVEL_2.targetRelics}) — manage currents & both barges`;
  }
  return getLevel1Hint(state);
}

export function checkLevelOutcome(state, collision) {
  if (state.level === 2) {
    if (collision.chainBroken || state.bargeHealth <= 0) {
      return {
        status: "lose",
        title: state.bargeHealth <= 0 ? "BARGE HULL BREACHED" : "PASSAGE LOST — CABLE SNAPPED",
        subtitle: `Cleared ${state.relicRecoveredCount}/${LEVEL_2.targetRelics} relics in Shifting Current Passage (${state.score} pts).`,
        button: "RETRY LEVEL 2",
      };
    }

    if (state.relicRecoveredCount >= LEVEL_2.targetRelics) {
      return {
        status: "win",
        title: "PASSAGE CLEARED",
        subtitle: `Shifting Current Passage complete! All ${LEVEL_2.targetRelics} relics hauled (${state.score} pts).`,
        button: "PLAY AGAIN",
      };
    }

    return { status: "playing" };
  }

  const outcome = checkLevel1Outcome(state, collision);
  if (outcome.status === "win") {
    return {
      status: "win_next",
      title: outcome.title,
      subtitle: `${outcome.subtitle} Ready for Level 2: Shifting Current Passage.`,
      button: "NEXT LEVEL",
    };
  }
  return outcome;
}
