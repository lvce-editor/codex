/**
How far from the bottom of the transcript, in pixels, still counts as the
bottom. Zoomed views can report fractional scroll positions.
*/
export const bottomThreshold = 4

/**
Whether a scroll container shows its last line, given the scrollTop,
scrollHeight and clientHeight of the element.
*/
export const isScrolledToBottom = (scrollTop: number, scrollHeight: number, clientHeight: number): boolean =>
  scrollHeight - clientHeight - scrollTop <= bottomThreshold
