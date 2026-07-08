import { INITIAL_TASKS, normalizeTask } from '../constants/routineData';
import type { Task } from '../types';

export const SETTINGS_STORAGE_KEY = 'daily-routine-app.settings.v1';
export const PROGRESS_STORAGE_KEY = 'daily-routine-app.progress.v1';
export const PROGRESS_TTL_MS = 24 * 60 * 60 * 1000;

type StoredSettings = {
  userName: string;
  tasks: Task[];
  wakeUpTime: number;
};

type StoredProgress = {
  completedTasks: number[];
  expiresAt: number;
};

const isBrowser = typeof window !== 'undefined';

const safeParse = <T>(raw: string | null): T | null => {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

export const loadSettings = (): StoredSettings => {
  if (!isBrowser) {
    return {
      userName: 'Ankit',
      tasks: INITIAL_TASKS,
      wakeUpTime: 8 * 60 + 30,
    };
  }

  const parsed = safeParse<Partial<StoredSettings>>(window.localStorage.getItem(SETTINGS_STORAGE_KEY));

  return {
    userName: typeof parsed?.userName === 'string' && parsed.userName.trim() ? parsed.userName : 'Ankit',
    tasks: Array.isArray(parsed?.tasks) && parsed.tasks.length > 0
      ? parsed.tasks.map((task) => normalizeTask(task as Task))
      : INITIAL_TASKS.map((task) => normalizeTask(task)),
    wakeUpTime: typeof parsed?.wakeUpTime === 'number' ? parsed.wakeUpTime : 8 * 60 + 30,
  };
};

export const saveSettings = (settings: StoredSettings) => {
  if (!isBrowser) return;
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
};

export const loadProgress = (): StoredProgress => {
  if (!isBrowser) {
    return { completedTasks: [], expiresAt: 0 };
  }

  const parsed = safeParse<StoredProgress>(window.localStorage.getItem(PROGRESS_STORAGE_KEY));
  if (!parsed || !Array.isArray(parsed.completedTasks) || typeof parsed.expiresAt !== 'number') {
    return { completedTasks: [], expiresAt: 0 };
  }

  if (Date.now() >= parsed.expiresAt) {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    return { completedTasks: [], expiresAt: 0 };
  }

  return {
    completedTasks: Array.from(
      new Set(parsed.completedTasks.filter((id): id is number => typeof id === 'number'))
    ),
    expiresAt: parsed.expiresAt,
  };
};

export const saveProgress = (progress: StoredProgress) => {
  if (!isBrowser) return;
  window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
};

export const clearProgress = () => {
  if (!isBrowser) return;
  window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
};
