/**
Moves the highlight by `delta` rows, wrapping around at both ends.
*/
export const moveModelMenuSelection = (selectedIndex: number, delta: number, count: number): number => {
  const current = Math.min(Math.max(0, selectedIndex), count - 1)
  return (current + delta + count) % count
}
