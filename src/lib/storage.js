// Small localStorage wrapper. Storage can be unavailable (private mode,
// embedded previews), so every call is wrapped and falls back quietly.
const KEY = 'nw-lab-progress-v1';

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Progress just won't persist between visits. The lab still works.
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
