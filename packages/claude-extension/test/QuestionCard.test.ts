import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PendingQuestion } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { canSubmitQuestion } from '../src/parts/CanSubmitQuestion/CanSubmitQuestion.ts'
import { getFocusSelector, inputSelector, questionInputFocusContextKey } from '../src/parts/CreateInstance/CreateInstance.ts'
import { getQuestionAnswers } from '../src/parts/GetQuestionAnswers/GetQuestionAnswers.ts'
import { getQuestionFocusItems } from '../src/parts/GetQuestionFocusItems/GetQuestionFocusItems.ts'
import { getQuestionKeyContext } from '../src/parts/GetQuestionKeyContext/GetQuestionKeyContext.ts'
import { getSettingsKeyContext } from '../src/parts/GetSettingsKeyContext/GetSettingsKeyContext.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { moveQuestionFocus } from '../src/parts/MoveQuestionFocus/MoveQuestionFocus.ts'
import { createQuestionForm, getOtherInputSelector, isOtherOption } from '../src/parts/QuestionForm/QuestionForm.ts'
import { render } from '../src/parts/Render/Render.ts'
import { setQuestionOtherText } from '../src/parts/SetQuestionOtherText/SetQuestionOtherText.ts'
import { toggleQuestionOption } from '../src/parts/ToggleQuestionOption/ToggleQuestionOption.ts'

const pending: PendingQuestion = {
  questions: [
    {
      header: 'Color',
      multiSelect: false,
      options: [
        { description: 'Warm', label: 'Red' },
        { description: '', label: 'Green' },
      ],
      question: 'Which color?',
    },
    {
      header: '',
      multiSelect: true,
      options: [
        { description: '', label: 'Apple' },
        { description: '', label: 'Banana' },
        { description: '', label: 'Cherry' },
      ],
      question: 'Which fruits?',
    },
  ],
  requestId: 'request-1',
  toolUseId: 'tool-1',
}

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('a single select question keeps one option, like radio buttons', () => {
  let form = createQuestionForm('run-1', pending)
  form = toggleQuestionOption(form, 0, 0)
  form = toggleQuestionOption(form, 0, 1)
  expect(form.selected[0]).toEqual([1])
  form = toggleQuestionOption(form, 0, 1)
  expect(form.selected[0]).toEqual([1])
})

test('a multiSelect question toggles its options in their order', () => {
  let form = createQuestionForm('run-1', pending)
  form = toggleQuestionOption(form, 1, 2)
  form = toggleQuestionOption(form, 1, 0)
  form = toggleQuestionOption(form, 1, 1)
  form = toggleQuestionOption(form, 1, 1)
  expect(form.selected[1]).toEqual([0, 2])
})

test('ignores options that do not exist', () => {
  const form = createQuestionForm('run-1', pending)
  expect(toggleQuestionOption(form, 0, 3)).toBe(form)
  expect(toggleQuestionOption(form, 2, 0)).toBe(form)
  expect(toggleQuestionOption(form, 0, -1)).toBe(form)
  expect(setQuestionOtherText(form, 5, 'x')).toBe(form)
})

test('the option after the last one is Other', () => {
  const form = createQuestionForm('run-1', pending)
  expect(isOtherOption(form, 0, 2)).toBe(true)
  expect(isOtherOption(form, 0, 1)).toBe(false)
  expect(isOtherOption(form, 1, 3)).toBe(true)
  expect(getOtherInputSelector(1)).toBe('[name="questionOther:1"]')
})

test('submits only when every question has an answer', () => {
  let form = createQuestionForm('run-1', pending)
  expect(canSubmitQuestion(form)).toBe(false)
  form = toggleQuestionOption(form, 0, 1)
  expect(canSubmitQuestion(form)).toBe(false)
  form = toggleQuestionOption(form, 1, 3)
  // Other needs text.
  expect(canSubmitQuestion(form)).toBe(false)
  form = setQuestionOtherText(form, 1, '  ')
  expect(canSubmitQuestion(form)).toBe(false)
  form = setQuestionOtherText(form, 1, ' Mango ')
  expect(canSubmitQuestion(form)).toBe(true)
  expect(canSubmitQuestion({ ...form, submitting: true })).toBe(false)
})

test('joins the answers of each question by its text', () => {
  let form = createQuestionForm('run-1', pending)
  form = toggleQuestionOption(form, 0, 2)
  form = setQuestionOtherText(form, 0, ' Purple ')
  form = toggleQuestionOption(form, 1, 2)
  form = toggleQuestionOption(form, 1, 0)
  form = toggleQuestionOption(form, 1, 3)
  form = setQuestionOtherText(form, 1, 'Mango')
  expect(getQuestionAnswers(form)).toEqual({
    'Which color?': 'Purple',
    'Which fruits?': 'Apple, Cherry, Mango',
  })
})

test('the arrow keys move through the options and Other of all questions', () => {
  const items = getQuestionFocusItems(pending.questions)
  expect(items).toHaveLength(7)
  expect(items[2]).toEqual({ optionIndex: 2, questionIndex: 0 })
  expect(items[3]).toEqual({ optionIndex: 0, questionIndex: 1 })
  expect(moveQuestionFocus(0, -1, 7)).toBe(6)
  expect(moveQuestionFocus(6, 1, 7)).toBe(0)
  expect(moveQuestionFocus(2, 1, 7)).toBe(3)
  expect(moveQuestionFocus(0, 1, 0)).toBe(0)
})

test('renders the questions as a card above the composer', () => {
  const form = toggleQuestionOption(createQuestionForm('run-1', pending), 0, 1)
  const state: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1', question: { ...form, focusIndex: 3 } }
  const nodes = render(state)
  const cardIndex = nodes.findIndex((node) => node.className === 'ClaudeQuestion')
  const composerIndex = nodes.findIndex((node) => typeof node.className === 'string' && node.className.startsWith('ClaudeComposer'))
  expect(cardIndex).toBeGreaterThan(-1)
  expect(cardIndex).toBeLessThan(composerIndex)
  expect(nodes[cardIndex]).toEqual(
    expect.objectContaining({ ariaActivedescendant: 'ClaudeQuestionOption-1-0', ariaLabel: 'Questions from Claude', tabIndex: 0 }),
  )
  expect(findByClass(state, 'ClaudeQuestionItem')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeQuestionHeader')).toHaveLength(1)
  const options = findByClass(state, 'ClaudeQuestionOption')
  expect(options).toHaveLength(7)
  expect(options[1]).toEqual(
    expect.objectContaining({ ariaChecked: true, name: 'questionOption:0:1', role: 'radio', type: VirtualDomElements.Button }),
  )
  expect(options[3]).toEqual(expect.objectContaining({ ariaChecked: false, role: 'checkbox' }))
  expect(findByClass(state, 'ClaudeQuestionOptionFocused')).toEqual([options[3]])
  expect(getTexts(state)).toEqual(expect.arrayContaining(['Which color?', 'Which fruits?', 'Warm', 'Other', 'Submit answer', 'Esc to cancel']))
  // The second question has no answer yet.
  expect(findByClass(state, 'ClaudeQuestionSubmit')[0]).toEqual(expect.objectContaining({ disabled: true, name: 'submitQuestion' }))
  expect(findByClass(state, 'ClaudeQuestionClose')[0]).toEqual(expect.objectContaining({ name: 'cancelQuestion' }))
  expect(findByClass(state, 'ClaudeQuestionOtherInput')).toHaveLength(0)
})

test('shows a text field for a chosen Other option', () => {
  let form = toggleQuestionOption(createQuestionForm('run-1', pending), 0, 2)
  form = setQuestionOtherText(form, 0, 'Purple')
  form = toggleQuestionOption(form, 1, 0)
  const state: ClaudeViewState = { ...createInitialState(), question: form }
  expect(findByClass(state, 'ClaudeQuestionOtherInput')).toEqual([
    expect.objectContaining({ name: 'questionOther:0', placeholder: 'Type your answer…', type: VirtualDomElements.Input, value: 'Purple' }),
  ])
  expect(findByClass(state, 'ClaudeQuestionSubmit')[0]).toEqual(expect.objectContaining({ disabled: false }))
  expect(findByClass({ ...state, question: { ...form, submitting: true } }, 'ClaudeQuestionSubmit')[0]).toEqual(
    expect.objectContaining({ disabled: true }),
  )
  expect(findByClass(createInitialState(), 'ClaudeQuestion')).toHaveLength(0)
})

test('the keys of the question card do not apply while the prompt has the focus', () => {
  const form = createQuestionForm('run-1', pending)
  const state: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1', question: form }
  expect(getQuestionKeyContext(state)).toEqual({
    'claude.questionCancel': true,
    'claude.questionFocus': true,
    'claude.questionOpen': true,
    'claude.questionSubmit': true,
  })
  expect(getQuestionKeyContext({ ...state, composerFocused: true })).toEqual({
    'claude.questionCancel': true,
    'claude.questionFocus': false,
    'claude.questionOpen': true,
    'claude.questionSubmit': false,
  })
  // Typing in the text field of Other keeps Space and the arrow keys, but
  // Enter still sends the answers.
  expect(getQuestionKeyContext({ ...state, question: { ...form, otherFocused: true } })).toEqual({
    'claude.questionCancel': true,
    'claude.questionFocus': false,
    'claude.questionOpen': true,
    'claude.questionSubmit': true,
  })
  expect(getQuestionKeyContext(createInitialState())).toEqual({
    'claude.questionCancel': false,
    'claude.questionFocus': false,
    'claude.questionOpen': false,
    'claude.questionSubmit': false,
  })
})

test('Escape cancels the questions instead of stopping Claude', () => {
  const state: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1' }
  expect(getSettingsKeyContext(state)['claude.escapeStops']).toBe(true)
  expect(getSettingsKeyContext({ ...state, question: createQuestionForm('run-1', pending) })['claude.escapeStops']).toBe(false)
})

test('focuses the question card when it opens and the prompt when it closes', () => {
  const closed = { 'claude.questionOpen': false }
  const open = { 'claude.questionOpen': true }
  expect(getFocusSelector(closed, open, '')).toBe('.ClaudeQuestion')
  expect(getFocusSelector(open, closed, '')).toBe(inputSelector)
})

test('focuses the text field of a chosen Other option', () => {
  const before = { 'claude.questionOpen': true, [questionInputFocusContextKey]: false }
  const after = { 'claude.questionOpen': true, [questionInputFocusContextKey]: true }
  expect(getFocusSelector(before, after, '', '[name="questionOther:0"]')).toBe('[name="questionOther:0"]')
  expect(getFocusSelector(before, before, '', '[name="questionOther:0"]')).toBe('')
})

test('collapses the card to its questions with the collapse button of the title row', () => {
  const form = createQuestionForm('run-1', pending)
  const expanded: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1', question: form }
  const [collapseButton] = findByClass(expanded, 'ClaudeQuestionCollapse')
  expect(collapseButton).toEqual(
    expect.objectContaining({ ariaExpanded: true, name: 'toggleQuestionCollapsed', title: 'Collapse the question', type: VirtualDomElements.Button }),
  )
  expect(findByClass(expanded, 'ClaudeQuestionActions')).toHaveLength(1)
  expect(findByClass(expanded, 'ClaudeQuestionClose')).toHaveLength(1)

  const collapsed: ClaudeViewState = { ...expanded, question: { ...form, collapsed: true } }
  expect(findByClass(collapsed, 'ClaudeQuestionCollapsed')).toHaveLength(1)
  expect(findByClass(collapsed, 'ClaudeQuestionCollapse')[0]).toEqual(expect.objectContaining({ ariaExpanded: false, title: 'Expand the question' }))
  expect(findByClass(collapsed, 'ClaudeQuestionTitle')).toHaveLength(2)
  expect(findByClass(collapsed, 'ClaudeQuestionHeader')).toHaveLength(1)
  expect(findByClass(collapsed, 'ClaudeQuestionOption')).toHaveLength(0)
  expect(findByClass(collapsed, 'ClaudeQuestionSubmit')).toHaveLength(0)
  expect(findByClass(collapsed, 'ClaudeQuestionHint')).toHaveLength(0)
  // The close button stays, so the questions can still be cancelled.
  expect(findByClass(collapsed, 'ClaudeQuestionClose')).toHaveLength(1)
})

test('only Escape applies to a collapsed card', () => {
  const form = { ...createQuestionForm('run-1', pending), collapsed: true }
  const state: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1', question: form }
  expect(getQuestionKeyContext(state)).toEqual({
    'claude.questionCancel': true,
    'claude.questionFocus': false,
    'claude.questionOpen': true,
    'claude.questionSubmit': false,
  })
})
