import { expect, test } from '@jest/globals'
import { readFile } from 'node:fs/promises'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createTranscriptScroller } from '../src/parts/CreateTranscriptScroller/CreateTranscriptScroller.ts'
import { bottomScrollTop } from '../src/parts/GetTranscriptScrollPosition/GetTranscriptScrollPosition.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { renderTranscript } from '../src/parts/Render/Render.ts'

const bottom = ['.ClaudeTranscript', bottomScrollTop]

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

const childClasses = (state: Readonly<ClaudeViewState>): readonly string[] =>
  renderTranscript(state).children.map((child) => String(child.node.className))

test('the transcript scroller scrolls with the render after the chat changed', () => {
  const scroller = createTranscriptScroller()
  scroller.scrollToBottom()
  scroller.handleRender()
  expect(scroller.renderScrollPosition(false)).toStrictEqual(bottom)
  // Later renders keep the position, so that the user can scroll.
  scroller.handleRender()
  expect(scroller.renderScrollPosition(false)).toStrictEqual([])
})

test('the transcript scroller does not scroll before a render', () => {
  const scroller = createTranscriptScroller()
  scroller.scrollToBottom()
  expect(scroller.renderScrollPosition(false)).toStrictEqual([])
  scroller.handleRender()
  expect(scroller.renderScrollPosition(false)).toStrictEqual(bottom)
})

test('the transcript scroller scrolls again for a change after the dom was rendered', () => {
  const scroller = createTranscriptScroller()
  scroller.scrollToBottom()
  scroller.handleRender()
  // An answer arrives after the dom was rendered, but before its scroll
  // position: the next render shows it and scrolls to it.
  scroller.scrollToBottom()
  expect(scroller.renderScrollPosition(false)).toStrictEqual(bottom)
  scroller.handleRender()
  expect(scroller.renderScrollPosition(false)).toStrictEqual(bottom)
  scroller.handleRender()
  expect(scroller.renderScrollPosition(false)).toStrictEqual([])
})

test('the transcript scroller keeps the position the user scrolled to', () => {
  const scroller = createTranscriptScroller()
  scroller.scrollToBottom()
  scroller.handleRender()
  expect(scroller.renderScrollPosition(true)).toStrictEqual([])
  scroller.handleRender()
  expect(scroller.renderScrollPosition(false)).toStrictEqual([])
})

test('the transcript ends with the scroll anchor', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [entry],
  }
  expect(childClasses(state).at(-1)).toBe('ClaudeTranscriptEnd')
  expect(childClasses(state).filter((className) => className === 'ClaudeTranscriptEnd')).toHaveLength(1)
})

test('the transcript ends with the scroll anchor after queued prompts', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [entry],
    queuedPrompts: [{ attachments: [], prompt: 'Next' }],
  }
  expect(childClasses(state).at(-1)).toBe('ClaudeTranscriptEnd')
})

test('an empty transcript has no scroll anchor', () => {
  expect(childClasses(createInitialState())).not.toContain('ClaudeTranscriptEnd')
})

test('only the end of the transcript can be its scroll anchor', async () => {
  const css = await readFile(new URL('../media/claude.css', import.meta.url), 'utf8')
  const getRuleBody = (selector: string): string => {
    const start = css.indexOf(`${selector} {`)
    expect(start).toBeGreaterThan(-1)
    return css.slice(start, css.indexOf('}', start))
  }
  expect(getRuleBody('.ClaudeTranscript > *')).toContain('overflow-anchor: none;')
  expect(getRuleBody('.ClaudeTranscriptEnd')).toContain('overflow-anchor: auto;')
  // The anchor takes the place of the bottom padding of the transcript, so it
  // is only visible at the last line.
  expect(getRuleBody('.ClaudeTranscriptEnd')).toContain('height: 1px;')
  expect(getRuleBody('.ClaudeTranscript')).toContain('padding: 0 var(--ClaudeTranscriptInset);')
})
