/**
 * Playable Level 1: Cobalt Extraction
 * - Two-node capstan
 * - One active heavy barge (left) with stationary angled bumper walls
 * - No magnetic ore tremors
 * - Win: recover 3 cobalt relics
 * - Lose: chain snaps or barge destroyed
 */

export const LEVEL_1 = Object.freeze({
  id: 1,
  name: "Cobalt Extraction",
  targetRelics: 3,
  activeBarges: 1,
  tremorsEnabled: false,
  stationaryBumpers: true,
});

export function getLevel1Hint(state) {
  if (state.relicRecoveredCount === 0) {
    if (state.tension > 68) return "Release Space to ease chain tension (or press R to lock ratchet)";
    if (!state.hauling && !state.ratchetLocked) return "Hold Space / W / Click to haul the cobalt relic";
    return "Hold B / Shift while hauling for indirect barge pull";
  }
  if (state.relicRecoveredCount === 1) {
    return "Press R to engage ratchet brake when tension spikes";
  }
  return `Final relic (${state.relicRecoveredCount}/${LEVEL_1.targetRelics}) — keep tension safe!`;
}

export function checkLevel1Outcome(state, collision) {
  if (collision.chainBroken || state.bargeHealth <= 0) {
    return {
      status: "lose",
      title: state.bargeHealth <= 0 ? "BARGE DESTROYED" : "CABLE SNAPPED",
      subtitle: `Recovered ${state.relicRecoveredCount}/${LEVEL_1.targetRelics} relics for ${state.score} pts.`,
      button: "RETRY",
    };
  }

  if (state.relicRecoveredCount >= LEVEL_1.targetRelics) {
    return {
      status: "win",
      title: "EXTRACTION COMPLETE",
      subtitle: `All ${LEVEL_1.targetRelics} cobalt relics recovered! Score: ${state.score} pts.`,
      button: "PLAY AGAIN",
    };
  }

  return { status: "playing" };
}
