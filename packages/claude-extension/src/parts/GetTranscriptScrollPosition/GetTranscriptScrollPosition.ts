import { transcriptSelector } from '../Render/Render.ts'

/**
Larger than any transcript; the browser scrolls to the last line instead.
*/
export const bottomScrollTop = Number.MAX_SAFE_INTEGER

/**
Where the view scrolls the transcript after a render: to its last line when
the chat changed while the transcript follows new output, and nowhere
otherwise, so that the position the user scrolled to is kept.
*/
export const getTranscriptScrollPosition = (scrollToBottom: boolean, scrolledUp: boolean): readonly [] | readonly [string, number] =>
  scrollToBottom && !scrolledUp ? [transcriptSelector, bottomScrollTop] : []
