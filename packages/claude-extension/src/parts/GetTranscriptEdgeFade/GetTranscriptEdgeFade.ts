import { isScrolledToBottom } from '../IsScrolledToBottom/IsScrolledToBottom.ts'

/**
How far from the top of the transcript, in pixels, still counts as the top.
Zoomed views can report fractional scroll positions.
*/
export const topThreshold = 1

/**
Which edges of the transcript have more content beyond them, so that they fade
out instead of cutting the content off.
*/
export interface TranscriptEdgeFade {
  readonly moreAbove: boolean
  readonly moreBelow: boolean
}

export const noTranscriptEdgeFade: TranscriptEdgeFade = { moreAbove: false, moreBelow: false }

/**
The edges that have more content beyond them, given the scrollTop, scrollHeight
and clientHeight of the transcript. A transcript that does not scroll has no
edge to fade.
*/
export const getTranscriptEdgeFade = (scrollTop: number, scrollHeight: number, clientHeight: number): TranscriptEdgeFade => ({
  moreAbove: scrollTop > topThreshold,
  moreBelow: !isScrolledToBottom(scrollTop, scrollHeight, clientHeight),
})
