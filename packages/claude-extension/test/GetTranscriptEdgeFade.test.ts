import { expect, test } from '@jest/globals'
import { getTranscriptEdgeFade, topThreshold } from '../src/parts/GetTranscriptEdgeFade/GetTranscriptEdgeFade.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { bottomThreshold } from '../src/parts/IsScrolledToBottom/IsScrolledToBottom.ts'
import { getTranscriptClassName } from '../src/parts/Render/Render.ts'

test('a transcript scrolled to its top has more content below only', () => {
  expect(getTranscriptEdgeFade(0, 1000, 300)).toStrictEqual({ moreAbove: false, moreBelow: true })
})

test('a transcript scrolled to its middle has more content on both edges', () => {
  expect(getTranscriptEdgeFade(350, 1000, 300)).toStrictEqual({ moreAbove: true, moreBelow: true })
})

test('a transcript scrolled to its last line has more content above only', () => {
  expect(getTranscriptEdgeFade(700, 1000, 300)).toStrictEqual({ moreAbove: true, moreBelow: false })
})

test('a transcript that does not overflow has no edge to fade', () => {
  expect(getTranscriptEdgeFade(0, 300, 300)).toStrictEqual({ moreAbove: false, moreBelow: false })
  expect(getTranscriptEdgeFade(0, 120, 300)).toStrictEqual({ moreAbove: false, moreBelow: false })
})

test('fractional scroll positions near the top and bottom do not fade the edge', () => {
  expect(getTranscriptEdgeFade(topThreshold / 2, 1000, 300)).toStrictEqual({ moreAbove: false, moreBelow: true })
  expect(getTranscriptEdgeFade(700 - bottomThreshold, 1000, 300)).toStrictEqual({ moreAbove: true, moreBelow: false })
})

test('the top edge fades once the transcript is scrolled past the top threshold', () => {
  expect(getTranscriptEdgeFade(topThreshold + 0.5, 1000, 300).moreAbove).toBe(true)
  expect(getTranscriptEdgeFade(topThreshold, 1000, 300).moreAbove).toBe(false)
})

test('the transcript has the fade classes only while more content is beyond its edges', () => {
  const state = createInitialState()
  expect(getTranscriptClassName(state)).toBe('ClaudeTranscript')
  expect(getTranscriptClassName({ ...state, transcriptEdgeFade: { moreAbove: false, moreBelow: true } })).toBe(
    'ClaudeTranscript ClaudeTranscriptMoreBelow',
  )
  expect(getTranscriptClassName({ ...state, transcriptEdgeFade: { moreAbove: true, moreBelow: true } })).toBe(
    'ClaudeTranscript ClaudeTranscriptMoreAbove ClaudeTranscriptMoreBelow',
  )
})

test('an unpinned transcript keeps its class next to the fade classes', () => {
  const state = createInitialState()
  const unpinned = { ...state, settings: { ...state.settings, pinPrompt: false }, transcriptEdgeFade: { moreAbove: true, moreBelow: false } }
  expect(getTranscriptClassName(unpinned)).toBe('ClaudeTranscript ClaudeTranscriptUnpinned ClaudeTranscriptMoreAbove')
})
