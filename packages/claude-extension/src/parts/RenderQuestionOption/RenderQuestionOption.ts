import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getQuestionOptionId } from '../GetQuestionOptionId/GetQuestionOptionId.ts'
import { span } from '../Span/Span.ts'

export interface QuestionOptionView {
  readonly checked: boolean
  readonly description: string
  readonly focused: boolean
  readonly label: string
  readonly multiSelect: boolean
  readonly optionIndex: number
  readonly questionIndex: number
}

/**
An option of the question card, drawn as a radio button, or as a checkbox for
a multiSelect question.
*/
export const renderQuestionOption = (option: Readonly<QuestionOptionView>): TreeNode => {
  const className = [
    'ClaudeQuestionOption',
    ...(option.checked ? ['ClaudeQuestionOptionChecked'] : []),
    ...(option.focused ? ['ClaudeQuestionOptionFocused'] : []),
  ].join(' ')
  const mark = option.multiSelect ? 'ClaudeQuestionCheckbox' : 'ClaudeQuestionRadio'
  return element(
    VirtualDomElements.Button,
    className,
    [
      span('ClaudeQuestionOptionNumber', String(option.optionIndex + 1)),
      element(VirtualDomElements.Span, `ClaudeQuestionMark ${mark}`, []),
      div('ClaudeQuestionOptionText', [
        span('ClaudeQuestionOptionLabel', option.label),
        ...(option.description ? [span('ClaudeQuestionOptionDescription', option.description)] : []),
      ]),
    ],
    {
      ariaChecked: option.checked,
      id: getQuestionOptionId(option.questionIndex, option.optionIndex),
      name: `questionOption:${option.questionIndex}:${option.optionIndex}`,
      onClick: 'handleClick',
      role: option.multiSelect ? 'checkbox' : 'radio',
      tabIndex: -1,
      title: option.description ? `${option.label} — ${option.description}` : option.label,
    },
  )
}
