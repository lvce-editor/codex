import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PendingQuestion } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { canSubmitQuestion } from '../src/parts/CanSubmitQuestion/CanSubmitQuestion.ts'
import { getFocusSelector, inputSelector, questionInputFocusContextKey } from '../src/parts/CreateInstance/CreateInstance.ts'
import { getQuestionAnswers } from '../src/parts/GetQuestionAnswers/GetQuestionAnswers.ts'
import { getQuestionEnterPick } from '../src/parts/GetQuestionEnterPick/GetQuestionEnterPick.ts'
import { getQuestionFocusItems } from '../src/parts/GetQuestionFocusItems/GetQuestionFocusItems.ts'
import { getQuestionKeyContext } from '../src/parts/GetQuestionKeyContext/GetQuestionKeyContext.ts'
import { getQuestionNumberPick } from '../src/parts/GetQuestionNumberPick/GetQuestionNumberPick.ts'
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
  expect(form.selected[0]).toStrictEqual([1])
  form = toggleQuestionOption(form, 0, 1)
  expect(form.selected[0]).toStrictEqual([1])
})

test('a multiSelect question toggles its options in their order', () => {
  let form = createQuestionForm('run-1', pending)
  form = toggleQuestionOption(form, 1, 2)
  form = toggleQuestionOption(form, 1, 0)
  form = toggleQuestionOption(form, 1, 1)
  form = toggleQuestionOption(form, 1, 1)
  expect(form.selected[1]).toStrictEqual([0, 2])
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
  expect(getQuestionAnswers(form)).toStrictEqual({
    'Which color?': 'Purple',
    'Which fruits?': 'Apple, Cherry, Mango',
  })
})

test('the arrow keys move through the options and Other of all questions', () => {
  const items = getQuestionFocusItems(pending.questions)
  expect(items).toHaveLength(7)
  expect(items[2]).toStrictEqual({ optionIndex: 2, questionIndex: 0 })
  expect(items[3]).toStrictEqual({ optionIndex: 0, questionIndex: 1 })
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
  expect(nodes[cardIndex]).toStrictEqual(
    expect.objectContaining({ ariaActivedescendant: 'ClaudeQuestionOption-1-0', ariaLabel: 'Questions from Claude', tabIndex: 0 }),
  )
  expect(findByClass(state, 'ClaudeQuestionItem')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeQuestionHeader')).toHaveLength(1)
  const options = findByClass(state, 'ClaudeQuestionOption')
  expect(options).toHaveLength(7)
  expect(options[1]).toStrictEqual(
    expect.objectContaining({ ariaChecked: true, name: 'questionOption:0:1', role: 'radio', type: VirtualDomElements.Button }),
  )
  expect(options[3]).toStrictEqual(expect.objectContaining({ ariaChecked: false, role: 'checkbox' }))
  expect(findByClass(state, 'ClaudeQuestionOptionFocused')).toStrictEqual([options[3]])
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Which color?', 'Which fruits?', 'Warm', 'Other', 'Submit answer', 'Esc to cancel']))
  // The second question has no answer yet.
  expect(findByClass(state, 'ClaudeQuestionSubmit')[0]).toStrictEqual(expect.objectContaining({ disabled: true, name: 'submitQuestion' }))
  expect(findByClass(state, 'ClaudeQuestionClose')[0]).toStrictEqual(expect.objectContaining({ name: 'cancelQuestion' }))
  expect(findByClass(state, 'ClaudeQuestionOtherInput')).toHaveLength(0)
})

test('Enter picks the highlighted option of a single-select question without an answer', () => {
  const form = { ...createQuestionForm('run-1', pending), focusIndex: 1 }
  expect(getQuestionEnterPick(form)).toStrictEqual({ optionIndex: 1, questionIndex: 0 })
})

test('Enter picks nothing once the question has an answer, or for a multiSelect question', () => {
  const chosen = toggleQuestionOption(createQuestionForm('run-1', pending), 0, 0)
  expect(getQuestionEnterPick({ ...chosen, focusIndex: 1 })).toBeUndefined()
  // Index 3 is the first option of the multiSelect question, which Enter only submits.
  expect(getQuestionEnterPick({ ...createQuestionForm('run-1', pending), focusIndex: 3 })).toBeUndefined()
  expect(getQuestionEnterPick({ ...createQuestionForm('run-1', pending), focusIndex: 99 })).toBeUndefined()
})

test('a number key chooses an option of the question with the highlight, Other included', () => {
  // Index 4 is the second option of the multiSelect question.
  const form = { ...createQuestionForm('run-1', pending), focusIndex: 4 }
  expect(getQuestionNumberPick(form, 3)).toStrictEqual({ optionIndex: 2, questionIndex: 1 })
  expect(getQuestionNumberPick(form, 4)).toStrictEqual({ optionIndex: 3, questionIndex: 1 })
  expect(getQuestionNumberPick(form, 0)).toBeUndefined()
  expect(getQuestionNumberPick(form, 5)).toBeUndefined()
  expect(getQuestionNumberPick(form, 9)).toBeUndefined()
  // Index 0 is the first question, which has two options and Other.
  expect(getQuestionNumberPick({ ...form, focusIndex: 0 }, 3)).toStrictEqual({ optionIndex: 2, questionIndex: 0 })
  expect(getQuestionNumberPick({ ...form, focusIndex: 0 }, 4)).toBeUndefined()
})

test('numbers the options and shows the submit hint once an answer can be submitted', () => {
  const unanswered = { ...createInitialState(), question: createQuestionForm('run-1', pending) }
  // The numbers of the options of both questions, Other included, in order.
  expect(getTexts(unanswered).filter((text) => text.length === 1 && text >= '1' && text <= '9')).toStrictEqual(['1', '2', '3', '1', '2', '3', '4'])
  expect(getTexts(unanswered)).toContain('Esc to cancel')
  expect(getTexts(unanswered)).not.toContain('Enter to submit · Esc to cancel')

  let answered = toggleQuestionOption(createQuestionForm('run-1', pending), 0, 0)
  answered = toggleQuestionOption(answered, 1, 0)
  const state: ClaudeViewState = { ...createInitialState(), question: answered }
  expect(getTexts(state)).toContain('Enter to submit · Esc to cancel')
  expect(getTexts(state)).not.toContain('Esc to cancel')
})

test('shows a text field for a chosen Other option', () => {
  let form = toggleQuestionOption(createQuestionForm('run-1', pending), 0, 2)
  form = setQuestionOtherText(form, 0, 'Purple')
  form = toggleQuestionOption(form, 1, 0)
  const state: ClaudeViewState = { ...createInitialState(), question: form }
  expect(findByClass(state, 'ClaudeQuestionOtherInput')).toStrictEqual([
    expect.objectContaining({ name: 'questionOther:0', placeholder: 'Type your answer…', type: VirtualDomElements.Input, value: 'Purple' }),
  ])
  expect(findByClass(state, 'ClaudeQuestionSubmit')[0]).toStrictEqual(expect.objectContaining({ disabled: false }))
  expect(findByClass({ ...state, question: { ...form, submitting: true } }, 'ClaudeQuestionSubmit')[0]).toStrictEqual(
    expect.objectContaining({ disabled: true }),
  )
  expect(findByClass(createInitialState(), 'ClaudeQuestion')).toHaveLength(0)
})

test('the keys of the question card do not apply while the prompt has the focus', () => {
  const form = createQuestionForm('run-1', pending)
  const state: ClaudeViewState = { ...createInitialState(), activeRunId: 'run-1', question: form }
  expect(getQuestionKeyContext(state)).toStrictEqual({
    'claude.questionCancel': true,
    'claude.questionFocus': true,
    'claude.questionOpen': true,
    'claude.questionSubmit': true,
  })
  expect(getQuestionKeyContext({ ...state, composerFocused: true })).toStrictEqual({
    'claude.questionCancel': true,
    'claude.questionFocus': false,
    'claude.questionOpen': true,
    'claude.questionSubmit': false,
  })
  // Typing in the text field of Other keeps Space and the arrow keys, but
  // Enter still sends the answers.
  expect(getQuestionKeyContext({ ...state, question: { ...form, otherFocused: true } })).toStrictEqual({
    'claude.questionCancel': true,
    'claude.questionFocus': false,
    'claude.questionOpen': true,
    'claude.questionSubmit': true,
  })
  expect(getQuestionKeyContext(createInitialState())).toStrictEqual({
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
  expect(collapseButton).toStrictEqual(
    expect.objectContaining({ ariaExpanded: true, name: 'toggleQuestionCollapsed', title: 'Collapse the question', type: VirtualDomElements.Button }),
  )
  expect(findByClass(expanded, 'ClaudeQuestionActions')).toHaveLength(1)
  expect(findByClass(expanded, 'ClaudeQuestionClose')).toHaveLength(1)

  const collapsed: ClaudeViewState = { ...expanded, question: { ...form, collapsed: true } }
  expect(findByClass(collapsed, 'ClaudeQuestionCollapsed')).toHaveLength(1)
  expect(findByClass(collapsed, 'ClaudeQuestionCollapse')[0]).toStrictEqual(
    expect.objectContaining({ ariaExpanded: false, title: 'Expand the question' }),
  )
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
  expect(getQuestionKeyContext(state)).toStrictEqual({
    'claude.questionCancel': true,
    'claude.questionFocus': false,
    'claude.questionOpen': true,
    'claude.questionSubmit': false,
  })
})
