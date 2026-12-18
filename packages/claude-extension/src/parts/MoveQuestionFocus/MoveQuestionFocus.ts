/**
Moves the highlighted option of the question card, wrapping around like the
menus of the view.
*/
export const moveQuestionFocus = (focusIndex: number, delta: number, count: number): number => {
  if (count <= 0) {
    return 0
  }
  return (((focusIndex + delta) % count) + count) % count
}
