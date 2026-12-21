import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { MarkdownBlockMarker } from '../Markdown/Markdown.ts'
import type { PlanCardState, PlanComment, PlanLineRange, PlanOption } from '../PlanCard/PlanCard.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getPlanLineName } from '../GetPlanLineName/GetPlanLineName.ts'
import { type CodeHighlighter, noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import {
  getPlanOptionElementId,
  planCardTitle,
  planCommentHint,
  planCommentName,
  planCommentPlaceholder,
  planFeedbackName,
  planFeedbackPlaceholder,
  planOptions,
} from '../PlanCard/PlanCard.ts'
import { renderMarkdown } from '../RenderMarkdown/RenderMarkdown.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'
import { truncate } from '../Truncate/Truncate.ts'

export const planLabel = "Claude's plan"

const planTitle = element(VirtualDomElements.H3, 'ClaudePlanTitle', [textNode(planCardTitle)])

const planHint = span('ClaudePlanHint', planCommentHint)

export const sendPlanFeedbackLabel = 'Send feedback'

export const addPlanCommentLabel = 'Comment'

export const removePlanCommentLabel = 'Remove comment'

export const removePlanCommentPrefix = 'removePlanComment:'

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

const isSameRange = (a: Readonly<PlanLineRange> | null, firstLine: number, lastLine: number): boolean =>
  a !== null && a.firstLine === firstLine && a.lastLine === lastLine

const hasComment = (comments: readonly PlanComment[], firstLine: number, lastLine: number): boolean =>
  comments.some((comment: Readonly<PlanComment>) => isSameRange(comment, firstLine, lastLine))

/**
Makes each block of the plan, such as a list item or a code block, selectable
by a click to comment on its lines, see getPlanLineName. The click listener is
on the plan body, so a click in a nested list item selects only that item, see
handlePlanLineClick.
*/
const getPlanLineMarker =
  (card: Readonly<PlanCardState>): MarkdownBlockMarker =>
  (node: TreeNode, firstLine: number, lastLine: number): TreeNode => {
    const classNames = [node.node.className, 'ClaudePlanLine']
    if (isSameRange(card.selection, firstLine, lastLine)) {
      classNames.push('ClaudePlanLineSelected')
    }
    if (hasComment(card.comments, firstLine, lastLine)) {
      classNames.push('ClaudePlanLineCommented')
    }
    const className = classNames.filter(Boolean).join(' ')
    return { children: node.children, node: { ...node.node, className, name: getPlanLineName({ firstLine, lastLine }) } }
  }

// The plan as Markdown, which scrolls inside the card.
const renderPlanBody = (card: Readonly<PlanCardState>, highlighter: CodeHighlighter): TreeNode => {
  const { plan, planFilePath } = card.pending
  const children = plan.trim()
    ? renderMarkdown(plan, highlighter, undefined, undefined, getPlanLineMarker(card))
    : [paragraph('ClaudePlanMissing', getMissingPlanText(planFilePath))]
  return div('ClaudePlanBody', children, { ariaLabel: planLabel, onClick: 'handlePlanLineClick', role: 'document' })
}

// The comment field for the selected lines, shown while lines are selected.
const renderCommentRow = (card: Readonly<PlanCardState>): readonly TreeNode[] => {
  if (!card.selection) {
    return []
  }
  const canAdd = Boolean(card.commentDraft.trim())
  return [
    div('ClaudePlanCommentRow', [
      element(VirtualDomElements.Input, 'ClaudePlanComment', [], {
        ariaLabel: planCommentPlaceholder,
        name: planCommentName,
        onBlur: 'handleBlur',
        onFocus: 'handleFocus',
        onInput: 'handleInput',
        placeholder: planCommentPlaceholder,
        value: card.commentDraft,
      }),
      element(VirtualDomElements.Button, 'ClaudePlanCommentAdd', [textNode(addPlanCommentLabel)], {
        name: 'addPlanComment',
        onClick: 'handleClick',
        title: addPlanCommentLabel,
        ...(!canAdd && { ariaDisabled: true, disabled: true }),
      }),
    ]),
  ]
}

const renderComment = (comment: Readonly<PlanComment>, index: number): TreeNode =>
  element(VirtualDomElements.Li, 'ClaudePlanCommentItem', [
    span('ClaudePlanCommentQuote', truncate(comment.quote)),
    span('ClaudePlanCommentText', comment.comment),
    iconButton(`${removePlanCommentPrefix}${index}`, removePlanCommentLabel, 'ClaudePlanCommentRemove'),
  ])

// The comments that are sent with the feedback.
const renderComments = (comments: readonly PlanComment[]): readonly TreeNode[] =>
  comments.length > 0 ? [element(VirtualDomElements.Ul, 'ClaudePlanComments', comments.map(renderComment), { ariaLabel: 'Comments' })] : []

/**
The "Accept this plan?" card of the ExitPlanMode tool above the composer, like
the Claude Code VS Code extension: the plan as Markdown, approving it in auto
or manual mode, keep planning and a field to tell Claude what to do instead.
Clicking a block of the plan selects it to add a comment, and the comments are
sent with the feedback.
*/
export const renderPlan = (card: Readonly<PlanCardState> | null, highlighter: CodeHighlighter = noHighlighter): TreeNode[] => {
  if (!card) {
    return []
  }
  const focused = getItemAt(planOptions, card.focusIndex)
  const focusedId = focused ? getPlanOptionElementId(focused.id) : ''
  const canSend = Boolean(card.feedback.trim()) || card.comments.length > 0
  return [
    div(
      'ClaudePlan',
      [
        div('ClaudePlanHeader', [planTitle, planHint]),
        renderPlanBody(card, highlighter),
        ...renderCommentRow(card),
        ...renderComments(card.comments),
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
          ...(canSend ? [iconButton('sendPlanFeedback', sendPlanFeedbackLabel, 'ClaudePlanFeedbackSend')] : []),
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
