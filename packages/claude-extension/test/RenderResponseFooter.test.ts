import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'
import { renderResponseBookmarks } from '../src/parts/RenderResponseBookmarks/RenderResponseBookmarks.ts'
import { renderResponseFooter } from '../src/parts/RenderResponseFooter/RenderResponseFooter.ts'

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const createTurn = (id: string, prompt: string): ClaudeEntry => ({
  blocks: [{ text: `Reply to ${prompt}`, type: 'text' }],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt,
  rateLimit: null,
  status: 'completed',
})

test('renders a bookmark button next to the copy button of a finished answer', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('run-1', 'First')],
  }
  const buttons = findByClass(state, 'ClaudeBookmarkResponseButton')
  expect(buttons).toHaveLength(1)
  expect(buttons[0]).toStrictEqual(
    expect.objectContaining({
      ariaLabel: 'Bookmark response',
      ariaPressed: false,
      name: 'bookmarkResponse:run-1',
      onClick: 'handleClick',
      title: 'Bookmark response',
      type: VirtualDomElements.Button,
    }),
  )
  expect(findByClass(state, 'ClaudeResponseActions')[0]).toStrictEqual(expect.objectContaining({ role: 'toolbar' }))
  expect(findByClass(state, 'ClaudeCopyResponseButton')).toHaveLength(1)
})

test('shows a bookmarked answer as pressed with a removal label', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    bookmarkedResponses: ['run-1'],
    entries: [createTurn('run-1', 'First'), createTurn('run-2', 'Second')],
  }
  const [pressed, notPressed] = findByClass(state, 'ClaudeBookmarkResponseButton')
  expect(pressed).toStrictEqual(
    expect.objectContaining({
      ariaLabel: 'Remove response bookmark',
      ariaPressed: true,
      className: 'ClaudeResponseAction ClaudeBookmarkResponseButton ClaudeBookmarkResponseButtonActive',
      name: 'bookmarkResponse:run-1',
    }),
  )
  expect(notPressed).toStrictEqual(expect.objectContaining({ ariaPressed: false, name: 'bookmarkResponse:run-2' }))
})

test('renders no bookmark button while the answer is running', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [{ ...createTurn('run-1', 'First'), status: 'running' }],
  }
  expect(findByClass(state, 'ClaudeBookmarkResponseButton')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeCopyResponseButton')).toHaveLength(0)
})

test('renders no bookmark button for an answer without text', () => {
  expect(renderResponseFooter({ ...createTurn('run-1', 'First'), blocks: [] }, '', false)).toStrictEqual([])
})

test('keeps the time under an answer without text, but without buttons', () => {
  const footer = renderResponseFooter({ ...createTurn('run-1', 'First'), blocks: [] }, '12:00', false)
  expect(footer).toHaveLength(1)
  expect(JSON.stringify(footer)).toContain('12:00')
  expect(JSON.stringify(footer)).not.toContain('ClaudeBookmarkResponseButton')
})

test('renders the empty state of the Bookmarks list', () => {
  const nodes = renderResponseBookmarks(true, [createTurn('run-1', 'First')], [])
  expect(JSON.stringify(nodes)).toContain('Bookmark a response with the bookmark button under it to keep it here.')
  expect(JSON.stringify(nodes)).not.toContain('ClaudeResponseBookmarkItem')
})

test('renders no Bookmarks list while it is closed', () => {
  expect(renderResponseBookmarks(false, [createTurn('run-1', 'First')], ['run-1'])).toStrictEqual([])
})

test('renders one item per bookmarked answer that jumps to its turn', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    bookmarkedResponses: ['run-2'],
    entries: [createTurn('run-1', 'First'), createTurn('run-2', 'Second')],
    responseBookmarksVisible: true,
  }
  const items = findByClass(state, 'ClaudeResponseBookmarkItem')
  expect(items).toHaveLength(1)
  expect(items[0]).toStrictEqual(expect.objectContaining({ name: 'jumpToBookmark:run-2', onClick: 'handleClick' }))
  expect(findByClass(state, 'ClaudeResponseBookmarks')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeResponseBookmarksClose')[0]).toStrictEqual(expect.objectContaining({ name: 'toggleResponseBookmarks' }))
})
