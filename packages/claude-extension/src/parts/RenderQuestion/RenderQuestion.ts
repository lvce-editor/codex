import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { Question } from '../ClaudeTypes/ClaudeTypes.ts'
import type { QuestionFormState } from '../QuestionForm/QuestionForm.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { canSubmitQuestion } from '../CanSubmitQuestion/CanSubmitQuestion.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getQuestionFocusItems } from '../GetQuestionFocusItems/GetQuestionFocusItems.ts'
import { getQuestionOptionId } from '../GetQuestionOptionId/GetQuestionOptionId.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { getOtherInputName, otherOptionLabel } from '../QuestionForm/QuestionForm.ts'
import { renderQuestionOption } from '../RenderQuestionOption/RenderQuestionOption.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const questionCardLabel = 'Questions from Claude'

export const submitQuestionLabel = 'Submit answer'

export const cancelQuestionHint = 'Esc to cancel'

export const otherPlaceholder = 'Type your answer…'

const renderQuestionItem = (form: Readonly<QuestionFormState>, question: Readonly<Question>, questionIndex: number, focusedId: string): TreeNode => {
  const selected = getItemAt(form.selected, questionIndex) || []
  const otherIndex = question.options.length
  const options = [...question.options, { description: '', label: otherOptionLabel }].map((option, optionIndex) =>
    renderQuestionOption({
      checked: selected.includes(optionIndex),
      description: option.description,
      focused: getQuestionOptionId(questionIndex, optionIndex) === focusedId,
      label: option.label,
      multiSelect: question.multiSelect,
      optionIndex,
      questionIndex,
    }),
  )
  const otherInput = selected.includes(otherIndex)
    ? [
        element(VirtualDomElements.Input, 'ClaudeQuestionOtherInput', [], {
          ariaLabel: `${otherOptionLabel} answer to: ${question.question}`,
          name: getOtherInputName(questionIndex),
          onBlur: 'handleBlur',
          onFocus: 'handleFocus',
          onInput: 'handleInput',
          placeholder: otherPlaceholder,
          value: getItemAt(form.otherTexts, questionIndex) || '',
        }),
      ]
    : []
  return div('ClaudeQuestionItem', [
    ...(question.header ? [span('ClaudeQuestionHeader', question.header)] : []),
    div('ClaudeQuestionTitle', [textNode(question.question)]),
    div('ClaudeQuestionOptions', [...options, ...otherInput], {
      ariaLabel: question.question,
      role: question.multiSelect ? 'group' : 'radiogroup',
    }),
  ])
}

/**
The question card of the AskUserQuestion tool above the composer, like the
Claude Code VS Code extension: each question with its options and Other,
Submit answer and Escape to cancel.
*/
export const renderQuestion = (form: Readonly<QuestionFormState> | null): TreeNode[] => {
  if (!form) {
    return []
  }
  const { questions } = form.pending
  const focusItems = getQuestionFocusItems(questions)
  const focused = getItemAt(focusItems, form.focusIndex) || getItemAt(focusItems, 0)
  const focusedId = focused ? getQuestionOptionId(focused.questionIndex, focused.optionIndex) : ''
  const enabled = canSubmitQuestion(form)
  const items = div(
    'ClaudeQuestionItems',
    questions.map((question, index) => renderQuestionItem(form, question, index, focusedId)),
  )
  return [
    div(
      'ClaudeQuestion',
      [
        div('ClaudeQuestionTop', [items, iconButton('cancelQuestion', 'Cancel', 'ClaudeQuestionClose')]),
        element(VirtualDomElements.Button, 'ClaudeQuestionSubmit', [textNode(form.submitting ? 'Submitting…' : submitQuestionLabel)], {
          ariaDisabled: !enabled,
          disabled: !enabled,
          name: 'submitQuestion',
          onClick: 'handleClick',
          title: submitQuestionLabel,
        }),
        span('ClaudeQuestionHint', cancelQuestionHint),
      ],
      {
        ariaActivedescendant: focusedId,
        ariaLabel: questionCardLabel,
        role: 'group',
        tabIndex: 0,
      },
    ),
  ]
}
