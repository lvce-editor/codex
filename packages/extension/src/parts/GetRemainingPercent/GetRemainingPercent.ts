export const getRemainingPercent = (usedPercent: number): number =>
  Math.min(100, Math.max(0, Math.round(100 - usedPercent)))
