import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import { readFile } from 'node:fs/promises'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { bottomScrollTop, getTranscriptScrollPosition } from '../src/parts/GetTranscriptScrollPosition/GetTranscriptScrollPosition.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { bottomThreshold, isScrolledToBottom } from '../src/parts/IsScrolledToBottom/IsScrolledToBottom.ts'
import { render } from '../src/parts/Render/Render.ts'
import {
  getTranscriptNewOutput,
  shouldShowJumpToLatest,
  shouldShowJumpToLatestDot,
} from '../src/parts/ShouldShowJumpToLatest/ShouldShowJumpToLatest.ts'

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
  expect(getTranscriptScrollPosition(true, false)).toStrictEqual(['.ClaudeTranscript', bottomScrollTop])
})

test('getTranscriptScrollPosition keeps the position the user scrolled to', () => {
  expect(getTranscriptScrollPosition(true, true)).toStrictEqual([])
})

test('getTranscriptScrollPosition does not scroll when nothing changed', () => {
  expect(getTranscriptScrollPosition(false, false)).toStrictEqual([])
  expect(getTranscriptScrollPosition(false, true)).toStrictEqual([])
})

test('the transcript reports its scroll position', () => {
  const [transcript] = findByClass(createInitialState(), 'ClaudeTranscript')
  expect(transcript).toStrictEqual(expect.objectContaining({ onScroll: 'handleTranscriptScroll' }))
})

test('shouldShowJumpToLatestDot is true for new output of the running turn while scrolled up', () => {
  expect(shouldShowJumpToLatestDot({ activeRunId: 'run-1', entries: [entry], transcriptNewOutput: true, transcriptScrolledUp: true })).toBe(true)
})

test('shouldShowJumpToLatestDot is false without new output', () => {
  expect(shouldShowJumpToLatestDot({ activeRunId: 'run-1', entries: [entry], transcriptNewOutput: false, transcriptScrolledUp: true })).toBe(false)
})

test('shouldShowJumpToLatestDot is false once the turn ended', () => {
  expect(shouldShowJumpToLatestDot({ activeRunId: '', entries: [entry], transcriptNewOutput: true, transcriptScrolledUp: true })).toBe(false)
})

test('shouldShowJumpToLatestDot is false at the bottom of the transcript', () => {
  expect(shouldShowJumpToLatestDot({ activeRunId: 'run-1', entries: [entry], transcriptNewOutput: true, transcriptScrolledUp: false })).toBe(false)
})

test('getTranscriptNewOutput notes output that arrives while scrolled up during a turn', () => {
  expect(getTranscriptNewOutput(false, true, true, true)).toBe(true)
})

test('getTranscriptNewOutput keeps new output while still scrolled up', () => {
  expect(getTranscriptNewOutput(true, true, true, false)).toBe(true)
})

test('getTranscriptNewOutput has no new output when nothing arrived', () => {
  expect(getTranscriptNewOutput(false, true, true, false)).toBe(false)
})

test('getTranscriptNewOutput forgets new output at the bottom of the transcript', () => {
  expect(getTranscriptNewOutput(true, false, true, false)).toBe(false)
  expect(getTranscriptNewOutput(false, false, true, true)).toBe(false)
})

test('getTranscriptNewOutput forgets new output once the turn ended', () => {
  expect(getTranscriptNewOutput(true, true, false, false)).toBe(false)
  expect(getTranscriptNewOutput(false, true, false, true)).toBe(false)
})

test('renders no jump button for an empty chat', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    transcriptScrolledUp: true,
  }
  expect(findByClass(state, 'ClaudeJumpToLatest')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeJumpToLatestContainer')).toHaveLength(0)
})

test('renders a hidden jump button at the bottom of the transcript, so that it can fade out', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [entry],
  }
  expect(findByClass(state, 'ClaudeJumpToLatestHidden')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeJumpToLatestVisible')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeJumpToLatestDot')).toHaveLength(0)
})

test('renders a round Jump to bottom button between the transcript and the composer when scrolled up', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [entry],
    transcriptScrolledUp: true,
  }
  const dom = render(state)
  const buttonIndex = dom.findIndex((node) => node.className === 'ClaudeJumpToLatest ClaudeJumpToLatestVisible')
  expect(dom[buttonIndex]).toStrictEqual(
    expect.objectContaining({
      ariaLabel: 'Jump to bottom',
      childCount: 1,
      name: 'jumpToLatest',
      onClick: 'handleClick',
      title: 'Jump to bottom',
      type: VirtualDomElements.Button,
    }),
  )
  expect(dom[buttonIndex + 1]).toStrictEqual(expect.objectContaining({ className: 'ClaudeJumpToLatestIcon' }))
  // An icon button without a text label.
  expect(dom.slice(buttonIndex)).not.toContainEqual(expect.objectContaining({ text: 'Jump to latest' }))
  const containerIndex = dom.findIndex((node) => node.className === 'ClaudeJumpToLatestContainer')
  const composerIndex = dom.findIndex((node) => typeof node.className === 'string' && node.className.startsWith('ClaudeComposer'))
  expect(containerIndex).toBe(buttonIndex - 1)
  expect(containerIndex).toBeLessThan(composerIndex)
})

test('renders a dot on the jump button for new output of the running turn', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    activeRunId: 'run-1',
    entries: [entry],
    transcriptNewOutput: true,
    transcriptScrolledUp: true,
  }
  const dom = render(state)
  const buttonIndex = dom.findIndex((node) => node.className === 'ClaudeJumpToLatest ClaudeJumpToLatestVisible')
  expect(dom[buttonIndex]).toStrictEqual(expect.objectContaining({ childCount: 2 }))
  expect(dom[buttonIndex + 2]).toStrictEqual(expect.objectContaining({ className: 'ClaudeJumpToLatestDot' }))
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
  expect(getRuleBody('.ClaudeJumpToLatest')).toContain('border-radius: 50%;')
})

test('fades the jump button in and out in 150 ms', async () => {
  const css = await readFile(new URL('../media/claude.css', import.meta.url), 'utf8')
  const getRuleBody = (selector: string): string => {
    const start = css.indexOf(`${selector} {`)
    return css.slice(start, css.indexOf('}', start))
  }
  expect(getRuleBody('.ClaudeJumpToLatestHidden')).toContain('opacity: 0;')
  expect(getRuleBody('.ClaudeJumpToLatestHidden')).toContain('visibility: hidden;')
  expect(getRuleBody('.ClaudeJumpToLatestHidden')).toContain('pointer-events: none;')
  expect(getRuleBody('.ClaudeJumpToLatestHidden')).toContain('opacity 150ms')
  expect(getRuleBody('.ClaudeJumpToLatestVisible')).toContain('opacity: 1;')
  expect(getRuleBody('.ClaudeJumpToLatestVisible')).toContain('opacity 150ms')
})
