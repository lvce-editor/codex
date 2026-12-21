import { expect, test } from '@jest/globals'
import type { PendingPlan } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { addPlanComment } from '../src/parts/AddPlanComment/AddPlanComment.ts'
import { formatPlanFeedback } from '../src/parts/FormatPlanFeedback/FormatPlanFeedback.ts'
import { getPlanKeyContext } from '../src/parts/GetPlanKeyContext/GetPlanKeyContext.ts'
import { getPlanLineName } from '../src/parts/GetPlanLineName/GetPlanLineName.ts'
import { getPlanQuote } from '../src/parts/GetPlanQuote/GetPlanQuote.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { parsePlanLineName } from '../src/parts/ParsePlanLineName/ParsePlanLineName.ts'
import { createPlanCard, type PlanCardState, planCommentHint } from '../src/parts/PlanCard/PlanCard.ts'
import { removePlanComment } from '../src/parts/RemovePlanComment/RemovePlanComment.ts'
import { type ClaudeViewState, render } from '../src/parts/Render/Render.ts'
import { renderMarkdown } from '../src/parts/RenderMarkdown/RenderMarkdown.ts'
import { selectPlanLines } from '../src/parts/SelectPlanLines/SelectPlanLines.ts'

const plan = [
  '# Add multiply', // 0
  '', // 1
  '1. Add `multiply` to math.js', // 2
  '   - export it', // 3
  '2. Add a test', // 4
  '', // 5
  '```js', // 6
  'export const multiply = (a, b) => a * b', // 7
  '```', // 8
  '', // 9
  'Keep the style', // 10
  'of add.', // 11
  '', // 12
  '> Note', // 13
  '', // 14
  '| a | b |', // 15
  '| - | - |', // 16
  '| 1 | 2 |', // 17
].join('\n')

const pending: PendingPlan = { plan, planFilePath: '', requestId: 'request-1', toolUseId: 'tool-1' }

const card = createPlanCard('run-1', pending)

const getState = (plan: Readonly<PlanCardState>): ClaudeViewState => ({ ...createInitialState(), activeRunId: 'run-1', plan })

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const flatten = (nodes: readonly TreeNode[]): readonly Record<string, unknown>[] =>
  nodes.flatMap((node) => [node.node as unknown as Record<string, unknown>, ...flatten(node.children)])

test('a click name holds the lines of a block of the plan', () => {
  expect(getPlanLineName({ firstLine: 6, lastLine: 8 })).toBe('planLine:6:8')
  expect(parsePlanLineName('planLine:6:8')).toStrictEqual({ firstLine: 6, lastLine: 8 })
  expect(parsePlanLineName('planLine:2:2')).toStrictEqual({ firstLine: 2, lastLine: 2 })
  expect(parsePlanLineName('planLine:8:6')).toBeUndefined()
  expect(parsePlanLineName('planLine:-1:2')).toBeUndefined()
  expect(parsePlanLineName('planLine:a:b')).toBeUndefined()
  expect(parsePlanLineName('planLine:1')).toBeUndefined()
  expect(parsePlanLineName('planLine::')).toBeUndefined()
  expect(parsePlanLineName('link:https://example.com')).toBeUndefined()
})

test('the Markdown marker gets every block of the plan with its source lines', () => {
  const ranges: string[] = []
  renderMarkdown(plan, undefined, undefined, '', (node, firstLine, lastLine) => {
    ranges.push(`${firstLine}-${lastLine}`)
    return node
  })
  // Nested list items are marked before the item that holds them.
  expect(ranges).toStrictEqual(['0-0', '3-3', '2-2', '4-4', '6-8', '10-11', '13-13', '15-17'])
})

test('marks the blocks of the plan without changing the Markdown', () => {
  const marked = flatten(renderMarkdown(plan, undefined, undefined, '', (node) => node))
  const unmarked = flatten(renderMarkdown(plan))
  expect(marked).toStrictEqual(unmarked)
})

test('quotes the source text of plan lines', () => {
  expect(getPlanQuote(plan, { firstLine: 2, lastLine: 2 })).toBe('1. Add `multiply` to math.js')
  expect(getPlanQuote(plan, { firstLine: 6, lastLine: 8 })).toBe('```js\nexport const multiply = (a, b) => a * b\n```')
  expect(getPlanQuote(plan, { firstLine: 40, lastLine: 41 })).toBe('')
})

test('clicking a block selects it, and clicking it again deselects it', () => {
  const selected = selectPlanLines(card, { firstLine: 2, lastLine: 2 })
  expect(selected.selection).toStrictEqual({ firstLine: 2, lastLine: 2 })
  expect(selectPlanLines(selected, { firstLine: 4, lastLine: 4 }).selection).toStrictEqual({ firstLine: 4, lastLine: 4 })
  expect(selectPlanLines(selected, { firstLine: 2, lastLine: 2 }).selection).toBeNull()
  // Lines without text cannot be selected.
  expect(selectPlanLines(card, { firstLine: 1, lastLine: 1 })).toBe(card)
  expect(selectPlanLines(card, { firstLine: 40, lastLine: 40 })).toBe(card)
})

test('adds a comment to the selected lines and clears the field and the selection', () => {
  const selected = { ...selectPlanLines(card, { firstLine: 2, lastLine: 2 }), commentDraft: '  use BigInt ' }
  const added = addPlanComment(selected)
  expect(added.comments).toStrictEqual([{ comment: 'use BigInt', firstLine: 2, lastLine: 2, quote: '1. Add `multiply` to math.js' }])
  expect(added.commentDraft).toBe('')
  expect(added.selection).toBeNull()
})

test('an empty comment or a comment without selected lines is not added', () => {
  const selected = selectPlanLines(card, { firstLine: 2, lastLine: 2 })
  expect(addPlanComment(selected)).toBe(selected)
  const whitespace = { ...selected, commentDraft: ' \n\t ' }
  expect(addPlanComment(whitespace)).toBe(whitespace)
  const unselected = { ...card, commentDraft: 'use BigInt' }
  expect(addPlanComment(unselected)).toBe(unselected)
})

test('removes a comment', () => {
  const first = addPlanComment({ ...selectPlanLines(card, { firstLine: 2, lastLine: 2 }), commentDraft: 'first' })
  const both = addPlanComment({ ...selectPlanLines(first, { firstLine: 4, lastLine: 4 }), commentDraft: 'second' })
  expect(removePlanComment(both, 0).comments.map((comment) => comment.comment)).toStrictEqual(['second'])
  expect(removePlanComment(both, 1).comments.map((comment) => comment.comment)).toStrictEqual(['first'])
  expect(removePlanComment(both, 2)).toBe(both)
  expect(removePlanComment(both, NaN)).toBe(both)
})

test('sends each comment below its quoted plan lines, then the feedback', () => {
  const comments = [
    { comment: 'use BigInt', firstLine: 2, lastLine: 2, quote: '1. Add `multiply` to math.js' },
    { comment: 'no semicolons', firstLine: 6, lastLine: 8, quote: '```js\n\nexport const multiply = (a, b) => a * b\n```' },
  ]
  expect(formatPlanFeedback(comments, ' Keep it short. ')).toBe(
    [
      '> 1. Add `multiply` to math.js',
      'use BigInt',
      '',
      '> ```js',
      '>',
      '> export const multiply = (a, b) => a * b',
      '> ```',
      'no semicolons',
      '',
      'Keep it short.',
    ].join('\n'),
  )
  expect(formatPlanFeedback([], ' Keep it short. ')).toBe('Keep it short.')
  expect(formatPlanFeedback([], '  ')).toBe('')
})

test('shows the hint and makes the blocks of the plan selectable', () => {
  const state = getState(card)
  expect(findByClass(state, 'ClaudePlanHint')).toHaveLength(1)
  expect(render(state)).toContainEqual(expect.objectContaining({ text: planCommentHint }))
  expect(findByClass(state, 'ClaudePlanBody')).toStrictEqual([expect.objectContaining({ onClick: 'handlePlanLineClick' })])
  expect(findByClass(state, 'ClaudePlanLine').map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual([
    'planLine:0:0',
    'planLine:2:2',
    'planLine:3:3',
    'planLine:4:4',
    'planLine:6:8',
    'planLine:10:11',
    'planLine:13:13',
    'planLine:15:17',
  ])
  expect(findByClass(state, 'ClaudePlanLineSelected')).toHaveLength(0)
  // The comment field appears only while lines are selected.
  expect(findByClass(state, 'ClaudePlanComment')).toHaveLength(0)
  expect(findByClass(state, 'ClaudePlanComments')).toHaveLength(0)
})

test('shows the comment field for the selected lines', () => {
  const selected = selectPlanLines(card, { firstLine: 2, lastLine: 2 })
  const state = getState(selected)
  expect(findByClass(state, 'ClaudePlanLineSelected')).toStrictEqual([expect.objectContaining({ name: 'planLine:2:2' })])
  expect(findByClass(state, 'ClaudePlanComment')).toStrictEqual([
    expect.objectContaining({ name: 'planComment', placeholder: 'Add a comment', value: '' }),
  ])
  // An empty comment cannot be added.
  expect(findByClass(state, 'ClaudePlanCommentAdd')).toStrictEqual([expect.objectContaining({ disabled: true, name: 'addPlanComment' })])
  const typed = getState({ ...selected, commentDraft: 'use BigInt' })
  expect(findByClass(typed, 'ClaudePlanCommentAdd')[0]).not.toHaveProperty('disabled')
  // Comments alone do not show the send button.
  expect(findByClass(typed, 'ClaudePlanFeedbackSend')).toHaveLength(0)
})

test('lists the comments, which can be sent without feedback', () => {
  const added = addPlanComment({ ...selectPlanLines(card, { firstLine: 2, lastLine: 2 }), commentDraft: 'use BigInt' })
  const state = getState(added)
  expect(findByClass(state, 'ClaudePlanCommentItem')).toHaveLength(1)
  expect(findByClass(state, 'ClaudePlanCommentText')).toHaveLength(1)
  expect(render(state)).toContainEqual(expect.objectContaining({ text: 'use BigInt' }))
  expect(findByClass(state, 'ClaudePlanCommentRemove')).toStrictEqual([expect.objectContaining({ name: 'removePlanComment:0' })])
  expect(findByClass(state, 'ClaudePlanLineCommented')).toStrictEqual([expect.objectContaining({ name: 'planLine:2:2' })])
  expect(findByClass(state, 'ClaudePlanFeedbackSend')).toStrictEqual([expect.objectContaining({ name: 'sendPlanFeedback' })])
})

test('the arrow keys do not move the highlight while typing a comment', () => {
  const state = getState({ ...selectPlanLines(card, { firstLine: 2, lastLine: 2 }), commentFocused: true })
  expect(getPlanKeyContext(state)).toStrictEqual({
    'claude.planCancel': true,
    'claude.planFocus': false,
    'claude.planOpen': true,
    'claude.planSubmit': true,
  })
})
