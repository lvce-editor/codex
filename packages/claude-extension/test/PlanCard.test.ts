import { expect, test } from '@jest/globals'
import type { PendingPlan } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getFocusSelector, inputSelector } from '../src/parts/CreateInstance/CreateInstance.ts'
import { getPlanKeyContext } from '../src/parts/GetPlanKeyContext/GetPlanKeyContext.ts'
import { getSettingsKeyContext } from '../src/parts/GetSettingsKeyContext/GetSettingsKeyContext.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { createPlanCard, findPlanOption, getPlanOptionDecision, planOptions } from '../src/parts/PlanCard/PlanCard.ts'
import { render } from '../src/parts/Render/Render.ts'
import { getMissingPlanText } from '../src/parts/RenderPlan/RenderPlan.ts'

const pending: PendingPlan = {
  plan: '# Add multiply\n\n1. Add `multiply` to math.js\n- test it\n\n```js\nexport const multiply = (a, b) => a * b\n```',
  planFilePath: '/home/user/.claude/plans/multiply.md',
  requestId: 'request-1',
  toolUseId: 'tool-1',
}

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('offers the choices of the Claude Code VS Code extension', () => {
  expect(planOptions.map((option) => option.label)).toStrictEqual(['Yes, and use auto mode', 'Yes, and manually approve edits', 'No, keep planning'])
  expect(findPlanOption('keepPlanning')?.hint).toBe('Esc')
  expect(findPlanOption('other')).toBeUndefined()
})

test('approving a plan switches to auto or manual mode, otherwise Claude keeps planning', () => {
  expect(planOptions.map(getPlanOptionDecision)).toStrictEqual([
    { kind: 'accept', permissionMode: 'auto' },
    { kind: 'accept', permissionMode: 'default' },
    { kind: 'keepPlanning' },
  ])
})

test('renders the plan as Markdown in a card above the composer', () => {
  const state: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1', plan: createPlanCard('run-1', pending) }
  const nodes = render(state)
  const card = findByClass(state, 'ClaudePlan')[0]
  expect(card).toStrictEqual(
    expect.objectContaining({ ariaActivedescendant: 'ClaudePlanOption-acceptAuto', ariaLabel: 'Accept this plan?', role: 'group', tabIndex: 0 }),
  )
  const cardIndex = nodes.findIndex((node) => node.className === 'ClaudePlan')
  const composerIndex = nodes.findIndex((node) => typeof node.className === 'string' && node.className.split(' ').includes('ClaudeComposerBusy'))
  expect(cardIndex).toBeGreaterThan(-1)
  expect(cardIndex).toBeLessThan(composerIndex)
  expect(getTexts(state)).toStrictEqual(
    expect.arrayContaining([
      'Accept this plan?',
      'Add multiply',
      'Yes, and use auto mode',
      'Yes, and manually approve edits',
      'No, keep planning',
      'Esc',
    ]),
  )
  const body = findByClass(state, 'ClaudePlanBody')
  expect(body).toHaveLength(1)
  // Headings, lists and code blocks of the plan are rendered as Markdown.
  expect(findByClass(state, 'ClaudeMarkdownHeading')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeMarkdownList').length).toBeGreaterThan(0)
  expect(findByClass(state, 'ClaudeCodeBlock')).toHaveLength(1)
  expect(findByClass(state, 'ClaudePlanOption')).toStrictEqual([
    expect.objectContaining({ className: 'ClaudePlanOption ClaudePlanOptionFocused', name: 'planOption:acceptAuto' }),
    expect.objectContaining({ name: 'planOption:acceptManual' }),
    expect.objectContaining({ name: 'planOption:keepPlanning' }),
  ])
  expect(findByClass(state, 'ClaudePlanFeedback')).toStrictEqual([
    expect.objectContaining({ name: 'planFeedback', placeholder: 'Tell Claude what to do instead', value: '' }),
  ])
  // The send button appears once there is feedback to send.
  expect(findByClass(state, 'ClaudePlanFeedbackSend')).toHaveLength(0)
  const withFeedback = { ...state, plan: { ...createPlanCard('run-1', pending), feedback: 'Use a new file' } }
  expect(findByClass(withFeedback, 'ClaudePlanFeedbackSend')).toStrictEqual([expect.objectContaining({ name: 'sendPlanFeedback' })])
  expect(findByClass(createInitialState(), 'ClaudePlan')).toHaveLength(0)
})

test('says where the plan is when the CLI did not send its text', () => {
  const state: ClaudeViewState = { ...createInitialState(), plan: createPlanCard('run-1', { ...pending, plan: ' ' }) }
  expect(getTexts(state)).toContain(getMissingPlanText(pending.planFilePath))
  expect(getMissingPlanText('')).toBe('Claude did not include the plan.')
})

test('the keys of the plan card do not apply while the prompt has the focus', () => {
  const card = createPlanCard('run-1', pending)
  const state: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1', plan: card }
  expect(getPlanKeyContext(state)).toStrictEqual({
    'claude.planCancel': true,
    'claude.planFocus': true,
    'claude.planOpen': true,
    'claude.planSubmit': true,
  })
  expect(getPlanKeyContext({ ...state, composerFocused: true })).toStrictEqual({
    'claude.planCancel': true,
    'claude.planFocus': false,
    'claude.planOpen': true,
    'claude.planSubmit': false,
  })
  // Typing feedback keeps the arrow keys, but Enter sends it.
  expect(getPlanKeyContext({ ...state, plan: { ...card, feedbackFocused: true } })).toStrictEqual({
    'claude.planCancel': true,
    'claude.planFocus': false,
    'claude.planOpen': true,
    'claude.planSubmit': true,
  })
  expect(getPlanKeyContext({ ...state, historyVisible: true })['claude.planCancel']).toBe(false)
  expect(getPlanKeyContext(createInitialState())).toStrictEqual({
    'claude.planCancel': false,
    'claude.planFocus': false,
    'claude.planOpen': false,
    'claude.planSubmit': false,
  })
})

test('Escape keeps planning instead of stopping Claude', () => {
  const state: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1' }
  expect(getSettingsKeyContext(state)['claude.escapeStops']).toBe(true)
  expect(getSettingsKeyContext({ ...state, plan: createPlanCard('run-1', pending) })['claude.escapeStops']).toBe(false)
})

test('focuses the plan card when it opens and the prompt when it closes', () => {
  const closed = { 'claude.planOpen': false }
  const open = { 'claude.planOpen': true }
  expect(getFocusSelector(closed, open, '')).toBe('.ClaudePlan')
  expect(getFocusSelector(open, closed, '')).toBe(inputSelector)
})
