/**
The index of the highlighted session after a move by delta. Unlike the / menu,
the highlight stops at the first and the last item instead of wrapping, and it
is clamped into the items shown when the filter has changed them.
*/
export const moveHistorySelection = (selectedIndex: number, delta: number, count: number): number => {
  if (count === 0) {
    return 0
  }
  return Math.min(Math.max(0, selectedIndex + delta), count - 1)
}
