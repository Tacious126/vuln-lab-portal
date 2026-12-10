import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadProgress, saveProgress, clearProgress } from './storage';
import { CHALLENGES, POINTS_PER_FLAG, HINT_COST } from './challenges';

// hintsUsed = hints that cost points (revealed before solving)
// hintsShown = all hints revealed (after solving they are free)
const EMPTY = { solved: {}, hintsUsed: {}, hintsShown: {}, secure: {} };

const LabContext = createContext(null);

export function LabProvider({ children }) {
  const [progress, setProgress] = useState(() => ({ ...EMPTY, ...(loadProgress() || {}) }));

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const value = useMemo(() => {
    const markSolved = (id) =>
      setProgress((p) => (p.solved[id] ? p : { ...p, solved: { ...p.solved, [id]: Date.now() } }));

    const spendHint = (id) =>
      setProgress((p) => ({
        ...p,
        hintsShown: { ...p.hintsShown, [id]: (p.hintsShown[id] || 0) + 1 },
        hintsUsed: p.solved[id] ? p.hintsUsed : { ...p.hintsUsed, [id]: (p.hintsUsed[id] || 0) + 1 },
      }));

    const setSecure = (id, on) => setProgress((p) => ({ ...p, secure: { ...p.secure, [id]: on } }));

    const reset = () => {
      clearProgress();
      setProgress(EMPTY);
    };

    const scoreFor = (id) =>
      progress.solved[id] ? Math.max(POINTS_PER_FLAG - (progress.hintsUsed[id] || 0) * HINT_COST, 20) : 0;

    const totalScore = CHALLENGES.reduce((sum, c) => sum + scoreFor(c.id), 0);
    const solvedCount = CHALLENGES.filter((c) => progress.solved[c.id]).length;

    return {
      ...progress,
      markSolved,
      spendHint,
      setSecure,
      reset,
      scoreFor,
      totalScore,
      solvedCount,
      maxScore: CHALLENGES.length * POINTS_PER_FLAG,
    };
  }, [progress]);

  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}

export function useLab() {
  const ctx = useContext(LabContext);
  if (!ctx) throw new Error('useLab must be used inside LabProvider');
  return ctx;
}
