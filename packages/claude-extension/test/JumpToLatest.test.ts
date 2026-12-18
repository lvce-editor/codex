import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import { readFile } from 'node:fs/promises'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { bottomScrollTop, getTranscriptScrollPosition } from '../src/parts/GetTranscriptScrollPosition/GetTranscriptScrollPosition.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { bottomThreshold, isScrolledToBottom } from '../src/parts/IsScrolledToBottom/IsScrolledToBottom.ts'
import { render } from '../src/parts/Render/Render.ts'
import { shouldShowJumpToLatest } from '../src/parts/ShouldShowJumpToLatest/ShouldShowJumpToLatest.ts'

const entry: ClaudeEntry = {
  blocks: [{ text: 'A long answer', type: 'text' }],
  error: '',
  errorDetail: '',
  errorKind: '',
  id: 'run-1',
  output: '',
  prompt: 'Explain',
  rateLimit: null,
  status: 'running',
}

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

test('isScrolledToBottom is true when the last line is visible', () => {
  expect(isScrolledToBottom(700, 1000, 300)).toBe(true)
})

test('isScrolledToBottom is true for content that does not overflow', () => {
  expect(isScrolledToBottom(0, 300, 300)).toBe(true)
  expect(isScrolledToBottom(0, 100, 300)).toBe(true)
})

test('isScrolledToBottom allows a few pixels of rounding', () => {
  expect(isScrolledToBottom(699.5, 1000, 300)).toBe(true)
  expect(isScrolledToBottom(700 - bottomThreshold, 1000, 300)).toBe(true)
})

test('isScrolledToBottom is false when scrolled up from the last line', () => {
  expect(isScrolledToBottom(700 - bottomThreshold - 1, 1000, 300)).toBe(false)
  expect(isScrolledToBottom(0, 1000, 300)).toBe(false)
})

test('shouldShowJumpToLatest is false while the transcript follows new output', () => {
  expect(shouldShowJumpToLatest({ entries: [entry], transcriptScrolledUp: false })).toBe(false)
})

test('shouldShowJumpToLatest is true when scrolled up from output', () => {
  expect(shouldShowJumpToLatest({ entries: [entry], transcriptScrolledUp: true })).toBe(true)
})

test('shouldShowJumpToLatest is false for an empty chat', () => {
  expect(shouldShowJumpToLatest({ entries: [], transcriptScrolledUp: true })).toBe(false)
})

test('getTranscriptScrollPosition scrolls to the last line while following', () => {
  expect(getTranscriptScrollPosition(true, false)).toEqual(['.ClaudeTranscript', bottomScrollTop])
})

test('getTranscriptScrollPosition keeps the position the user scrolled to', () => {
  expect(getTranscriptScrollPosition(true, true)).toEqual([])
})

test('getTranscriptScrollPosition does not scroll when nothing changed', () => {
  expect(getTranscriptScrollPosition(false, false)).toEqual([])
  expect(getTranscriptScrollPosition(false, true)).toEqual([])
})

test('the transcript reports its scroll position', () => {
  const [transcript] = findByClass(createInitialState(), 'ClaudeTranscript')
  expect(transcript).toEqual(expect.objectContaining({ onScroll: 'handleTranscriptScroll' }))
})

test('renders no Jump to latest button at the bottom of the transcript', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [entry],
  }
  expect(findByClass(state, 'ClaudeJumpToLatest')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeJumpToLatestContainer')).toHaveLength(0)
})

test('renders a Jump to latest button between the transcript and the composer when scrolled up', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [entry],
    transcriptScrolledUp: true,
  }
  const dom = render(state)
  const buttonIndex = dom.findIndex((node) => node.className === 'ClaudeJumpToLatest')
  expect(dom[buttonIndex]).toEqual(
    expect.objectContaining({
      name: 'jumpToLatest',
      onClick: 'handleClick',
      type: VirtualDomElements.Button,
    }),
  )
  expect(dom.slice(buttonIndex)).toContainEqual(expect.objectContaining({ text: 'Jump to latest' }))
  const containerIndex = dom.findIndex((node) => node.className === 'ClaudeJumpToLatestContainer')
  const composerIndex = dom.findIndex((node) => typeof node.className === 'string' && node.className.startsWith('ClaudeComposer'))
  expect(containerIndex).toBe(buttonIndex - 1)
  expect(containerIndex).toBeLessThan(composerIndex)
})

test('floats the Jump to latest button over the transcript without taking space', async () => {
  const css = await readFile(new URL('../media/claude.css', import.meta.url), 'utf8')
  const getRuleBody = (selector: string): string => {
    const start = css.indexOf(`${selector} {`)
    return css.slice(start, css.indexOf('}', start))
  }
  expect(getRuleBody('.ClaudeJumpToLatestContainer')).toContain('height: 0;')
  expect(getRuleBody('.ClaudeJumpToLatestContainer')).toContain('position: relative;')
  expect(getRuleBody('.ClaudeJumpToLatest')).toContain('position: absolute;')
  // Above the pinned prompts, which use z-index 1.
  expect(getRuleBody('.ClaudeJumpToLatest')).toContain('z-index: 3;')
})
