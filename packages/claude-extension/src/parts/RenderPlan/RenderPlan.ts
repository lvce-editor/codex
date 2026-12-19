import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PendingPlan } from '../ClaudeTypes/ClaudeTypes.ts'
import type { PlanCardState, PlanOption } from '../PlanCard/PlanCard.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { type CodeHighlighter, noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { getPlanOptionElementId, planCardTitle, planFeedbackName, planFeedbackPlaceholder, planOptions } from '../PlanCard/PlanCard.ts'
import { renderMarkdown } from '../RenderMarkdown/RenderMarkdown.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const planLabel = "Claude's plan"

const planTitle = element(VirtualDomElements.H3, 'ClaudePlanTitle', [textNode(planCardTitle)])

export const sendPlanFeedbackLabel = 'Send feedback'

export const getMissingPlanText = (planFilePath: string): string =>
  planFilePath ? `Claude saved the plan to ${planFilePath}.` : 'Claude did not include the plan.'

const renderPlanOption = (option: Readonly<PlanOption>, focused: boolean): TreeNode =>
  element(
    VirtualDomElements.Button,
    focused ? 'ClaudePlanOption ClaudePlanOptionFocused' : 'ClaudePlanOption',
    [span('ClaudePlanOptionLabel', option.label), ...(option.hint ? [span('ClaudePlanOptionHint', option.hint)] : [])],
    {
      id: getPlanOptionElementId(option.id),
      name: `planOption:${option.id}`,
      onClick: 'handleClick',
      role: 'option',
      tabIndex: -1,
      title: option.label,
    },
  )

// The plan as Markdown, which scrolls inside the card.
const renderPlanBody = ({ plan, planFilePath }: Readonly<PendingPlan>, highlighter: CodeHighlighter): TreeNode => {
  const children = plan.trim() ? renderMarkdown(plan, highlighter) : [paragraph('ClaudePlanMissing', getMissingPlanText(planFilePath))]
  return div('ClaudePlanBody', children, { ariaLabel: planLabel, role: 'document' })
}

/**
The "Accept this plan?" card of the ExitPlanMode tool above the composer, like
the Claude Code VS Code extension: the plan as Markdown, approving it in auto
or manual mode, keep planning and a field to tell Claude what to do instead.
*/
export const renderPlan = (card: Readonly<PlanCardState> | null, highlighter: CodeHighlighter = noHighlighter): TreeNode[] => {
  if (!card) {
    return []
  }
  const focused = getItemAt(planOptions, card.focusIndex)
  const focusedId = focused ? getPlanOptionElementId(focused.id) : ''
  const hasFeedback = Boolean(card.feedback.trim())
  return [
    div(
      'ClaudePlan',
      [
        div('ClaudePlanHeader', [planTitle]),
        renderPlanBody(card.pending, highlighter),
        div(
          'ClaudePlanOptions',
          planOptions.map((option) => renderPlanOption(option, !card.submitting && option === focused)),
          { ariaLabel: planCardTitle, role: 'listbox' },
        ),
        div('ClaudePlanFeedbackRow', [
          element(VirtualDomElements.Input, 'ClaudePlanFeedback', [], {
            ariaLabel: planFeedbackPlaceholder,
            name: planFeedbackName,
            onBlur: 'handleBlur',
            onFocus: 'handleFocus',
            onInput: 'handleInput',
            placeholder: planFeedbackPlaceholder,
            value: card.feedback,
          }),
          ...(hasFeedback ? [iconButton('sendPlanFeedback', sendPlanFeedbackLabel, 'ClaudePlanFeedbackSend')] : []),
        ]),
      ],
      {
        ariaActivedescendant: focusedId,
        ariaBusy: card.submitting,
        ariaLabel: planCardTitle,
        role: 'group',
        tabIndex: 0,
      },
    ),
  ]
}
