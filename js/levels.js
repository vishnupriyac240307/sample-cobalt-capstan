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

export const LEVEL_3 = Object.freeze({
  id: 3,
  name: "Twin Capstan Junction",
  targetRelics: 7,
  activeBarges: 2,
  tremorsEnabled: false,
  stationaryBumpers: false,
  twinJunction: true,
  currentMultiplier: 1.85,
  wallNormalAngleDeg: 44,
  tensionTrimBonus: 1.25,
});

export const LEVEL_4 = Object.freeze({
  id: 4,
  name: "Magnetic Ore Inferno",
  targetRelics: 9,
  activeBarges: 2,
  tremorsEnabled: true,
  stationaryBumpers: false,
  twinJunction: true,
  unstableChains: true,
  currentMultiplier: 2.15,
  wallNormalAngleDeg: 50,
  tensionTrimBonus: 1.35,
});

export const LEVEL_5 = Object.freeze({
  id: 5,
  name: "Subterranean Chainworks",
  targetRelics: 11,
  activeBarges: 2,
  tremorsEnabled: true,
  stationaryBumpers: false,
  twinJunction: true,
  unstableChains: true,
  branchingRoutes: true,
  currentMultiplier: 2.35,
  wallNormalAngleDeg: 54,
  tensionTrimBonus: 1.45,
});

export const LEVEL_6 = Object.freeze({
  id: 6,
  name: "Cobalt Core Collapse",
  targetRelics: 13,
  activeBarges: 2,
  tremorsEnabled: true,
  extremeTremors: true,
  stationaryBumpers: false,
  twinJunction: true,
  unstableChains: true,
  branchingRoutes: true,
  currentMultiplier: 2.65,
  wallNormalAngleDeg: 58,
  tensionTrimBonus: 1.6,
});

export function getLevelConfig(levelId = 1) {
  if (levelId === 6) return LEVEL_6;
  if (levelId === 5) return LEVEL_5;
  if (levelId === 4) return LEVEL_4;
  if (levelId === 3) return LEVEL_3;
  return levelId === 2 ? LEVEL_2 : LEVEL_1;
}

export function getLevelHint(state) {
  if (state.level === 6) {
    if (state.env?.tremorActive) {
      return "CORE COLLAPSE TREMOR! Lock ratchet (R) or emergency release!";
    }
    return `Core Collapse (${state.relicRecoveredCount}/${LEVEL_6.targetRelics}) — survive the final haul!`;
  }
  if (state.level === 5) {
    if (state.env?.tremorActive) {
      return "CHAINWORKS TREMOR! Lock ratchet (R) or ease tension!";
    }
    if (Math.abs(state.capstanTrim) > 0.2) {
      return "Sync interconnected arrays (A/D) across branching routes!";
    }
    return `Chainworks (${state.relicRecoveredCount}/${LEVEL_5.targetRelics}) — master arrays & currents`;
  }
  if (state.level === 4) {
    if (state.env?.tremorActive) {
      return "MAGNETIC TREMOR! Release Space or lock ratchet (R) immediately!";
    }
    if (state.env?.tremorWarning) {
      return "Tremor incoming — ease chain tension below 70%!";
    }
    return `Inferno (${state.relicRecoveredCount}/${LEVEL_4.targetRelics}) — master tremors, trim & twin barges`;
  }
  if (state.level === 3) {
    if (Math.abs(state.capstanTrim) > 0.25) {
      return "Sync twin capstan nodes (A/D) to survive complex rebounds!";
    }
    if (state.tension > 70) {
      return "Heavy junction load! Engage ratchet (R) or hold B to assist";
    }
    return `Twin Junction (${state.relicRecoveredCount}/${LEVEL_3.targetRelics}) — coordinate both barges`;
  }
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
  if (state.level === 6) {
    if (collision.chainBroken || state.bargeHealth <= 0) {
      return {
        status: "lose",
        title: state.bargeHealth <= 0 ? "CORE CRUSHED THE BARGES" : "CORE COLLAPSE — CABLE SNAPPED",
        subtitle: `Extracted ${state.relicRecoveredCount}/${LEVEL_6.targetRelics} relics in Cobalt Core Collapse (${state.score} pts).`,
        button: "RETRY LEVEL 6",
      };
    }

    if (state.relicRecoveredCount >= LEVEL_6.targetRelics) {
      return {
        status: "win",
        title: "COBALT CORE SURVIVED",
        subtitle: `All 6 levels complete! All ${LEVEL_6.targetRelics} final relics recovered (${state.score} pts).`,
        button: "PLAY AGAIN",
      };
    }

    return { status: "playing" };
  }

  if (state.level === 5) {
    if (collision.chainBroken || state.bargeHealth <= 0) {
      return {
        status: "lose",
        title: state.bargeHealth <= 0 ? "CHAINWORKS COLLAPSE" : "ARRAY FAILURE — CABLE SNAPPED",
        subtitle: `Extracted ${state.relicRecoveredCount}/${LEVEL_5.targetRelics} relics in Subterranean Chainworks (${state.score} pts).`,
        button: "RETRY LEVEL 5",
      };
    }

    if (state.relicRecoveredCount >= LEVEL_5.targetRelics) {
      return {
        status: "win_next",
        title: "CHAINWORKS MASTERED",
        subtitle: `Subterranean Chainworks cleared! Ready for Final Level 6: Cobalt Core Collapse.`,
        button: "NEXT LEVEL",
      };
    }

    return { status: "playing" };
  }

  if (state.level === 4) {
    if (collision.chainBroken || state.bargeHealth <= 0) {
      return {
        status: "lose",
        title: state.bargeHealth <= 0 ? "BARGES SHATTERED" : "INFERNO CLAIMED THE RIG",
        subtitle: `Extracted ${state.relicRecoveredCount}/${LEVEL_4.targetRelics} relics in Magnetic Ore Inferno (${state.score} pts).`,
        button: "RETRY LEVEL 4",
      };
    }

    if (state.relicRecoveredCount >= LEVEL_4.targetRelics) {
      return {
        status: "win_next",
        title: "INFERNO CONQUERED",
        subtitle: `Magnetic Ore Inferno cleared! Ready for Level 5: Subterranean Chainworks.`,
        button: "NEXT LEVEL",
      };
    }

    return { status: "playing" };
  }

  if (state.level === 3) {
    if (collision.chainBroken || state.bargeHealth <= 0) {
      return {
        status: "lose",
        title: state.bargeHealth <= 0 ? "TWIN BARGES LOST" : "JUNCTION FAILURE — CABLE SNAPPED",
        subtitle: `Extracted ${state.relicRecoveredCount}/${LEVEL_3.targetRelics} relics at Twin Capstan Junction (${state.score} pts).`,
        button: "RETRY LEVEL 3",
      };
    }

    if (state.relicRecoveredCount >= LEVEL_3.targetRelics) {
      return {
        status: "win_next",
        title: "JUNCTION MASTERED",
        subtitle: `Twin Capstan Junction cleared! Ready for Final Level 4: Magnetic Ore Inferno.`,
        button: "NEXT LEVEL",
      };
    }

    return { status: "playing" };
  }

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
        status: "win_next",
        title: "PASSAGE CLEARED",
        subtitle: `Shifting Current Passage complete! Ready for Level 3: Twin Capstan Junction.`,
        button: "NEXT LEVEL",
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
