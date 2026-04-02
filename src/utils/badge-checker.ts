import {
  awardBadge,
  hasBadge,
  getStreak,
  getFavorites,
  getRecentProgress,
} from '../db/database';

/**
 * Checks various conditions and awards badges that the user has earned
 * but not yet received. Call this after meaningful user actions
 * (completing a track, opening the app, finishing sadhana, etc.).
 */
export async function checkAndAwardBadges(): Promise<void> {
  // --- Streak badges ---
  const streak = await getStreak();
  if (streak >= 7 && !(await hasBadge('streak-7'))) {
    await awardBadge('streak-7');
  }
  if (streak >= 30 && !(await hasBadge('streak-30'))) {
    await awardBadge('streak-30');
  }

  // --- First favorite badge ---
  const favorites = await getFavorites();
  if (favorites.length > 0 && !(await hasBadge('first-favorite'))) {
    await awardBadge('first-favorite');
  }

  // --- First listen badge (any progress entry counts) ---
  const recentProgress = await getRecentProgress();
  if (recentProgress.length > 0 && !(await hasBadge('first-listen'))) {
    await awardBadge('first-listen');
  }

  // --- Time-of-day badges ---
  const currentHour = new Date().getHours();
  if (currentHour < 7 && !(await hasBadge('early-bird'))) {
    await awardBadge('early-bird');
  }
  if (currentHour >= 22 && !(await hasBadge('night-owl'))) {
    await awardBadge('night-owl');
  }
}
