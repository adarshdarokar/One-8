/**
 * Lightweight adaptive performance tier classifier.
 * Uses supported browser hardware signals and reduced-motion preferences
 * to scale particle density, canvas DPR, and expensive compositor effects
 * without altering visual identity or layout.
 *
 * @returns {'high' | 'mid' | 'low'}
 */
export function getPerfTier() {
  if (typeof window === 'undefined') return 'high';

  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 'low';
    }

    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4; // GB (Chromium; undefined on Safari/Firefox -> default 4)
    const conn = navigator.connection;
    const saveData = Boolean(conn?.saveData);

    if (saveData || cores <= 2 || mem <= 2) return 'low';
    if (cores <= 4 || mem <= 4) return 'mid';
    return 'high';
  } catch {
    return 'mid';
  }
}

export function applyPerfTier() {
  if (typeof document === 'undefined') return 'high';
  const tier = getPerfTier();
  document.documentElement.dataset.perfTier = tier;
  return tier;
}
