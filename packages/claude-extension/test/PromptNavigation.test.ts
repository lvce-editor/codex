import { expect, test } from '@jest/globals'
import type { ClaudeEntry, OutputBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { focusTargets, getFocusSelector, requestedFocusContextKey } from '../src/parts/CreateInstance/CreateInstance.ts'
import { createTranscriptScroller } from '../src/parts/CreateTranscriptScroller/CreateTranscriptScroller.ts'
import { getAnswerElementId } from '../src/parts/GetAnswerElementId/GetAnswerElementId.ts'
import { getLastMessageSelector } from '../src/parts/GetLastMessageSelector/GetLastMessageSelector.ts'
import { getPromptElementId } from '../src/parts/GetPromptElementId/GetPromptElementId.ts'
import { getPromptNavigationTarget } from '../src/parts/GetPromptNavigationTarget/GetPromptNavigationTarget.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isCurrentPrompt } from '../src/parts/IsCurrentPrompt/IsCurrentPrompt.ts'
import { renderEntry } from '../src/parts/Render/Render.ts'

const createEntry = (index: number, blocks: readonly OutputBlock[] = [{ text: `Answer ${index}`, type: 'text' }]): ClaudeEntry => ({
  blocks,
  error: '',
  errorDetail: '',
  errorKind: '',
  id: `run-${index}`,
  output: '',
  prompt: `Question ${index}`,
  rateLimit: null,
  status: 'completed',
})

const entries: readonly ClaudeEntry[] = [createEntry(1), createEntry(2), createEntry(3)]

const findNode = (node: TreeNode, className: string): TreeNode | undefined => {
  if (String(node.node.className).split(' ').includes(className)) {
    return node
  }
  for (const child of node.children) {
    const found = findNode(child, className)
    if (found) {
      return found
    }
  }
  return undefined
}

test('getPromptNavigationTarget goes to the latest prompt first when moving up', () => {
  expect(getPromptNavigationTarget(entries, '', -1)).toBe(2)
})

test('getPromptNavigationTarget has nothing below the latest output', () => {
  expect(getPromptNavigationTarget(entries, '', 1)).toBe(-1)
})

test('getPromptNavigationTarget moves to the previous and the next prompt', () => {
  expect(getPromptNavigationTarget(entries, 'run-3', -1)).toBe(1)
  expect(getPromptNavigationTarget(entries, 'run-2', -1)).toBe(0)
  expect(getPromptNavigationTarget(entries, 'run-1', 1)).toBe(1)
  expect(getPromptNavigationTarget(entries, 'run-2', 1)).toBe(2)
})

test('getPromptNavigationTarget stays at the first and at the latest prompt', () => {
  expect(getPromptNavigationTarget(entries, 'run-1', -1)).toBe(0)
  expect(getPromptNavigationTarget(entries, 'run-3', 1)).toBe(2)
})

test('getPromptNavigationTarget starts again from the latest output when the prompt is gone', () => {
  expect(getPromptNavigationTarget(entries, 'run-removed', -1)).toBe(2)
  expect(getPromptNavigationTarget(entries, 'run-removed', 1)).toBe(-1)
})

test('getPromptNavigationTarget finds no prompt in an empty chat', () => {
  expect(getPromptNavigationTarget([], '', -1)).toBe(-1)
  expect(getPromptNavigationTarget([], '', 1)).toBe(-1)
})

test('getLastMessageSelector selects the answer of the latest turn', () => {
  expect(getLastMessageSelector(entries)).toBe(`#${getAnswerElementId(2)}`)
})

test('getLastMessageSelector selects the prompt of a latest turn without an answer yet', () => {
  expect(getLastMessageSelector([createEntry(1), createEntry(2, [])])).toBe(`#${getPromptElementId(1)}`)
})

test('getLastMessageSelector selects nothing in an empty chat', () => {
  expect(getLastMessageSelector([])).toBe('')
})

test('renderEntry makes the prompt and the answer of a turn focusable by id', () => {
  const state = { ...createInitialState(), entries }
  const turn = renderEntry(state, 1)
  const prompt = findNode(turn, 'ClaudeUserMessage')
  const answer = findNode(turn, 'ClaudeTimeline')
  expect(prompt?.node).toStrictEqual(
    expect.objectContaining({
      id: getPromptElementId(1),
      onFocus: 'handlePromptFocus',
      tabIndex: -1,
    }),
  )
  expect(answer?.node).toStrictEqual(expect.objectContaining({ id: getAnswerElementId(1), tabIndex: -1 }))
})

test('the transcript scroller scrolls to a position with the next render only', () => {
  const scroller = createTranscriptScroller()
  scroller.scrollTo(420)
  expect(scroller.renderScrollPosition(true)).toStrictEqual(['.ClaudeTranscript', 420])
  expect(scroller.renderScrollPosition(true)).toStrictEqual([])
})

test('the transcript scroller lets a later scroll to the bottom replace a scroll to a position', () => {
  const scroller = createTranscriptScroller()
  scroller.scrollTo(420)
  scroller.scrollToBottom()
  scroller.handleRender()
  expect(scroller.renderScrollPosition(false)).toStrictEqual(['.ClaudeTranscript', Number.MAX_SAFE_INTEGER])
})

test('the transcript scroller lets a scroll to a position replace a pending scroll to the bottom', () => {
  const scroller = createTranscriptScroller()
  scroller.scrollToBottom()
  scroller.handleRender()
  scroller.scrollTo(80)
  expect(scroller.renderScrollPosition(false)).toStrictEqual(['.ClaudeTranscript', 80])
  scroller.handleRender()
  expect(scroller.renderScrollPosition(false)).toStrictEqual([])
})

test('getFocusSelector focuses the requested element when its toggle flips', () => {
  const selector = `#${getPromptElementId(2)}`
  expect(getFocusSelector({ [requestedFocusContextKey]: false }, { [requestedFocusContextKey]: true }, '', '', selector)).toBe(selector)
  expect(getFocusSelector({ [requestedFocusContextKey]: true }, { [requestedFocusContextKey]: false }, '', '', selector)).toBe(selector)
})

test('getFocusSelector does not focus the requested element without a flip', () => {
  const selector = `#${getPromptElementId(2)}`
  expect(getFocusSelector({}, { [requestedFocusContextKey]: true }, '', '', selector)).toBe('')
  expect(getFocusSelector({ [requestedFocusContextKey]: true }, { [requestedFocusContextKey]: true }, '', '', selector)).toBe('')
})

test('getFocusSelector gives the requested element precedence over a menu closing', () => {
  const selector = `#${getAnswerElementId(0)}`
  const target = focusTargets[0]
  const before = { [requestedFocusContextKey]: false, [target.contextKey]: true }
  const after = { [requestedFocusContextKey]: true, [target.contextKey]: false }
  expect(getFocusSelector(before, after, '', '', selector)).toBe(selector)
})

test('isCurrentPrompt is true for the prompt that the transcript was scrolled to', () => {
  expect(isCurrentPrompt({ entryId: 'run-2', scrollTop: 300 }, 'run-2')).toBe(true)
  expect(isCurrentPrompt({ entryId: 'run-2', scrollTop: 300 }, 'run-1')).toBe(false)
})

test('isCurrentPrompt is false before the position of the turn is read', () => {
  expect(isCurrentPrompt({ entryId: 'run-2', scrollTop: -1 }, 'run-2')).toBe(false)
  expect(isCurrentPrompt(null, 'run-2')).toBe(false)
})

test('renderEntry marks only the current prompt', () => {
  const state = { ...createInitialState(), entries, promptNavigation: { entryId: 'run-2', scrollTop: 300 } }
  expect(findNode(renderEntry(state, 1), 'ClaudeUserMessage')?.node).toStrictEqual(expect.objectContaining({ ariaCurrent: 'true' }))
  expect(findNode(renderEntry(state, 0), 'ClaudeUserMessage')?.node).not.toHaveProperty('ariaCurrent')
})
