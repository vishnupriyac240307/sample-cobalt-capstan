const STORAGE_KEY = "cobalt_capstan_progress_v1";
export const MAX_LEVEL = 6;

export function createDefaultProgress() {
  return {
    unlockedMax: 1,
    completed: {}, // { [levelId]: true }
    bestScores: {}, // { [levelId]: number }
  };
}

export function loadProgress(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return createDefaultProgress();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw);
    return {
      unlockedMax: Math.max(1, Math.min(MAX_LEVEL, Number(parsed.unlockedMax) || 1)),
      completed: parsed.completed && typeof parsed.completed === "object" ? { ...parsed.completed } : {},
      bestScores: parsed.bestScores && typeof parsed.bestScores === "object" ? { ...parsed.bestScores } : {},
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function isLevelUnlocked(progress, levelId) {
  return levelId >= 1 && levelId <= MAX_LEVEL && levelId <= (progress?.unlockedMax ?? 1);
}

export function completeLevel(progress, levelId, score = 0) {
  const next = {
    unlockedMax: progress.unlockedMax,
    completed: { ...progress.completed },
    bestScores: { ...progress.bestScores },
  };

  if (levelId >= 1 && levelId <= MAX_LEVEL) {
    next.completed[levelId] = true;
    next.bestScores[levelId] = Math.max(next.bestScores[levelId] ?? 0, score);
    if (levelId < MAX_LEVEL) {
      next.unlockedMax = Math.max(next.unlockedMax, levelId + 1);
    }
  }
  return next;
}
