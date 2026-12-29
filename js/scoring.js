/**
 * Scoring, level rating, bonus rewards, and achievements for Cobalt Capstan.
 */

export function calculateLevelScore(metrics) {
  const haulDistancePts = Math.round((metrics.haulDistance ?? 0) * 2.5);
  const tensionEff = Math.max(0, Math.min(1, metrics.tensionEfficiency ?? 0.7));
  const tensionBonus = Math.round(tensionEff * 300);
  const reboundBonus = Math.round((metrics.rebounds ?? 0) * 75);
  const timeBonus = Math.max(0, Math.round((90 - (metrics.completionTime ?? 60)) * 4));
  const integrityBonus = Math.round(Math.max(0, Math.min(100, metrics.bargeHealth ?? 100)) * 3);

  const total = haulDistancePts + tensionBonus + reboundBonus + timeBonus + integrityBonus;

  let rating = "C";
  if (total >= 950) rating = "S";
  else if (total >= 750) rating = "A";
  else if (total >= 550) rating = "B";

  const achievements = [];
  if (tensionEff >= 0.85) achievements.push("IRON_NERVES");
  if ((metrics.bargeHealth ?? 0) >= 95) achievements.push("CLEAN_HULL");
  if ((metrics.completionTime ?? 999) <= 35) achievements.push("SPEED_HAULER");
  if (rating === "S") achievements.push("MASTER_EXTRACTOR");

  return {
    total,
    rating,
    breakdown: {
      haulDistancePts,
      tensionBonus,
      reboundBonus,
      timeBonus,
      integrityBonus,
    },
    achievements,
  };
}
