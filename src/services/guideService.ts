import { apiClient } from './apiClient';
import { UserGuideProgress } from '../types';

const LOCAL_STORAGE_KEY = 'hermes_user_guide_progress';

export const DEFAULT_GUIDE_PROGRESS: UserGuideProgress = {
  started: false,
  completed: false,
  currentStep: 1,
  completedSteps: [],
  tourCompleted: false,
  onboardingGuideShown: false,
  lastGuideSection: 'guide_intro_builder',
  beginnerMode: true,
};

/**
 * Load user guide progress from Cloud SQL backend with localStorage fallback
 */
export async function loadGuideProgress(userId?: string): Promise<UserGuideProgress> {
  // Check local cache first
  let cached: UserGuideProgress | null = null;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      cached = JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Failed to parse cached guide progress:', err);
  }

  if (!userId) {
    return cached || DEFAULT_GUIDE_PROGRESS;
  }

  try {
    const serverProgress = await apiClient.getGuideProgress();
    if (serverProgress) {
      const merged: UserGuideProgress = {
        ...DEFAULT_GUIDE_PROGRESS,
        ...serverProgress,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
  } catch (err) {
    console.warn('loadGuideProgress API error, using local fallback:', err);
  }

  return cached || DEFAULT_GUIDE_PROGRESS;
}

/**
 * Save user guide progress to Cloud SQL backend & sync to local cache
 */
export async function saveGuideProgress(
  userId: string | undefined,
  updates: Partial<UserGuideProgress>
): Promise<UserGuideProgress> {
  const current = await loadGuideProgress(userId);
  const updated: UserGuideProgress = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  // Always update local cache immediately for responsive UI
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Local storage write failed:', e);
  }

  if (!userId) {
    return updated;
  }

  try {
    await apiClient.saveGuideProgress(updated);
  } catch (err) {
    console.warn('saveGuideProgress API failed, kept in local cache:', err);
  }

  return updated;
}

/**
 * Reset guide progress only (preserves all assistant data)
 */
export async function resetGuideProgress(userId?: string): Promise<UserGuideProgress> {
  const resetState: UserGuideProgress = {
    ...DEFAULT_GUIDE_PROGRESS,
    onboardingGuideShown: true,
    beginnerMode: true,
  };
  return await saveGuideProgress(userId, resetState);
}
