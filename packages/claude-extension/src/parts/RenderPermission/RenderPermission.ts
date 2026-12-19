import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PendingPermission } from '../ClaudeTypes/ClaudeTypes.ts'
import type { DiffHunk } from '../GetMultiEditDiff/GetMultiEditDiff.ts'
import type { PermissionCardState, PermissionOption } from '../PermissionCard/PermissionCard.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getPermissionDiff } from '../GetPermissionDiff/GetPermissionDiff.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import {
  getPermissionCardLabel,
  getPermissionCardTitle,
  getPermissionDescription,
  getPermissionDetail,
  getPermissionOptionElementId,
  getPermissionOptions,
  isEditPermission,
  permissionFeedbackName,
  permissionFeedbackPlaceholder,
} from '../PermissionCard/PermissionCard.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const sendPermissionFeedbackLabel = 'Send feedback'

const renderPermissionOption = (option: Readonly<PermissionOption>, focused: boolean): TreeNode =>
  element(
    VirtualDomElements.Button,
    focused ? 'ClaudePermissionOption ClaudePermissionOptionFocused' : 'ClaudePermissionOption',
    [span('ClaudePermissionOptionHint', option.hint), span('ClaudePermissionOptionLabel', option.label)],
    {
      id: getPermissionOptionElementId(option.id),
      name: `permissionOption:${option.id}`,
      onClick: 'handleClick',
      role: 'option',
      tabIndex: -1,
      title: option.label,
    },
  )

const renderDiffLine = (type: 'added' | 'removed', text: string): TreeNode =>
  div(`ClaudePermissionLine ClaudePermissionLine${type === 'added' ? 'Added' : 'Removed'}`, [
    span('ClaudePermissionSign', type === 'added' ? '+' : '-'),
    span('ClaudePermissionText', text),
  ])

const renderHunks = (hunks: readonly DiffHunk[]): TreeNode[] =>
  hunks.flatMap((hunk) => hunk.lines.map((line) => renderDiffLine(line.type, line.text)))

// The number of added and removed lines of an edit, and the change.
const renderEdit = (pending: Readonly<PendingPermission>): TreeNode[] => {
  const diff = getPermissionDiff(pending)
  return [
    div('ClaudePermissionCount', [span('ClaudePermissionAdded', `+${diff.added}`), span('ClaudePermissionRemoved', `-${diff.removed}`)]),
    div('ClaudePermissionDiff', renderHunks(diff.hunks)),
  ]
}

/**
What another tool call works on, such as the command of Bash after a prompt,
which wraps inside the card and scrolls when it is long, and its description.
*/
const renderToolCall = (pending: Readonly<PendingPermission>): TreeNode[] => {
  const detail = getPermissionDetail(pending)
  const description = getPermissionDescription(pending)
  const nodes: TreeNode[] = []
  if (detail) {
    const isCommand = pending.toolName === 'Bash'
    nodes.push(
      div(isCommand ? 'ClaudePermissionCommand' : 'ClaudePermissionDetail', [
        ...(isCommand ? [span('ClaudePermissionPrompt', '$')] : []),
        span('ClaudePermissionCommandText', detail),
      ]),
    )
  }
  if (description) {
    nodes.push(paragraph('ClaudePermissionDescription', description))
  }
  return nodes
}

const renderFeedback = (card: Readonly<PermissionCardState>): TreeNode =>
  div('ClaudePermissionFeedbackRow', [
    element(VirtualDomElements.Input, 'ClaudePermissionFeedback', [], {
      ariaLabel: permissionFeedbackPlaceholder,
      name: permissionFeedbackName,
      onBlur: 'handleBlur',
      onFocus: 'handleFocus',
      onInput: 'handleInput',
      placeholder: permissionFeedbackPlaceholder,
      value: card.feedback,
    }),
    ...(card.feedback.trim() ? [iconButton('sendPermissionFeedback', sendPermissionFeedbackLabel, 'ClaudePermissionFeedbackSend')] : []),
  ])

/**
The permission card above the composer, like the Claude Code VS Code
extension. For an edit, the "Make this edit?" card shows the file, the number
of added and removed lines and the change, and offers to allow all edits of the
session. For another tool, such as the "Allow this bash command?" card, it
shows the command and its description, and offers to save the rule that the CLI
suggests. Both can deny the call or tell Claude what to do instead.
*/
export const renderPermission = (card: Readonly<PermissionCardState> | null): TreeNode[] => {
  if (!card) {
    return []
  }
  const { pending } = card
  const options = getPermissionOptions(pending)
  const focused = getItemAt(options, card.focusIndex)
  const title = getPermissionCardTitle(pending)
  return [
    div(
      'ClaudePermission',
      [
        element(VirtualDomElements.H3, 'ClaudePermissionTitle', [textNode(title)]),
        ...(isEditPermission(pending) ? renderEdit(pending) : renderToolCall(pending)),
        div(
          'ClaudePermissionOptions',
          options.map((option) => renderPermissionOption(option, !card.submitting && option === focused)),
          { ariaLabel: title, role: 'listbox' },
        ),
        renderFeedback(card),
      ],
      {
        ariaActivedescendant: focused ? getPermissionOptionElementId(focused.id) : '',
        ariaBusy: card.submitting,
        ariaLabel: getPermissionCardLabel(pending),
        role: 'group',
        tabIndex: 0,
      },
    ),
  ]
}
