import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PendingPermission } from '../ClaudeTypes/ClaudeTypes.ts'
import type { DiffHunk, DiffLine } from '../GetMultiEditDiff/GetMultiEditDiff.ts'
import type { PermissionCardState, PermissionOption } from '../PermissionCard/PermissionCard.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getPermissionDiff } from '../GetPermissionDiff/GetPermissionDiff.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { numberEditHunk } from '../NumberEditHunk/NumberEditHunk.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import {
  getAllowAlwaysText,
  getPermissionCardLabel,
  getPermissionCardTitle,
  getPermissionDescription,
  getPermissionDetail,
  getPermissionDiffToggleLabel,
  getPermissionOptionElementId,
  getPermissionOptions,
  getPermissionScopeLabel,
  isEditPermission,
  permissionDiffToggleName,
  permissionFeedbackName,
  permissionFeedbackPlaceholder,
  permissionScopes,
  type PermissionScopeOption,
} from '../PermissionCard/PermissionCard.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const sendPermissionFeedbackLabel = 'Send feedback'

// The hint, such as Esc, is shown at the right of the label when the option has one.
const renderOptionHint = (option: Readonly<PermissionOption>): TreeNode[] => (option.hint ? [span('ClaudePermissionOptionHint', option.hint)] : [])

const renderPermissionOption = (option: Readonly<PermissionOption>, focused: boolean): TreeNode =>
  element(
    VirtualDomElements.Button,
    focused ? 'ClaudePermissionOption ClaudePermissionOptionFocused' : 'ClaudePermissionOption',
    [span('ClaudePermissionOptionLabel', option.label), ...renderOptionHint(option)],
    {
      id: getPermissionOptionElementId(option.id),
      name: `permissionOption:${option.id}`,
      onClick: 'handleClick',
      role: 'option',
      tabIndex: -1,
      title: option.label,
    },
  )

// The label of the always-allow option, whose rule is bold.
const renderAllowAlwaysLabel = (prefix: string, rule: string, suffix: string): TreeNode =>
  element(VirtualDomElements.Span, 'ClaudePermissionOptionLabel', [textNode(prefix), span('ClaudePermissionRule', rule), textNode(suffix)])

// The button that opens the scope menu, showing the scope of the rule.
const renderScopeButton = (card: Readonly<PermissionCardState>): TreeNode => {
  const label = getPermissionScopeLabel(card.scope)
  return element(
    VirtualDomElements.Button,
    'ClaudePermissionScope',
    [span('ClaudePermissionScopeLabel', label), span('ClaudePermissionScopeChevron', '⌄')],
    {
      ariaExpanded: card.scopeMenuOpen,
      ariaHasPopup: 'menu',
      ariaLabel: `Save the rule ${label}`,
      name: 'togglePermissionScope',
      onClick: 'handleClick',
      title: 'Where the rule is saved',
    },
  )
}

/**
The always-allow option, such as "Yes, allow **npm init \*** for", whose rule
is bold, followed by the scope menu button. The button is not nested in the
option, so that a click on the scope does not choose the option.
*/
const renderAllowAlwaysOption = (card: Readonly<PermissionCardState>, option: Readonly<PermissionOption>, focused: boolean): TreeNode => {
  const { prefix, rule, suffix } = getAllowAlwaysText(card.pending.suggestions)
  const className = focused ? 'ClaudePermissionOption ClaudePermissionOptionFocused' : 'ClaudePermissionOption'
  const button = element(VirtualDomElements.Button, className, [renderAllowAlwaysLabel(prefix, rule, suffix), ...renderOptionHint(option)], {
    id: getPermissionOptionElementId(option.id),
    name: `permissionOption:${option.id}`,
    onClick: 'handleClick',
    role: 'option',
    tabIndex: -1,
    title: option.label,
  })
  return div('ClaudePermissionAlwaysRow', [button, renderScopeButton(card), ...(card.scopeMenuOpen ? [renderScopeMenu(card)] : [])])
}

// The item of the scope menu for one scope, which is highlighted when chosen.
const renderScopeItem = (card: Readonly<PermissionCardState>, scope: Readonly<PermissionScopeOption>): TreeNode =>
  element(
    VirtualDomElements.Button,
    scope.id === card.scope ? 'ClaudePermissionScopeItem ClaudePermissionScopeItemSelected' : 'ClaudePermissionScopeItem',
    [textNode(scope.label)],
    {
      name: `permissionScope:${scope.id}`,
      onClick: 'handleClick',
      role: 'option',
      tabIndex: -1,
      title: scope.label,
    },
  )

// The scopes that "Yes, allow … for" can save its rule to.
const renderScopeMenu = (card: Readonly<PermissionCardState>): TreeNode =>
  div(
    'ClaudePermissionScopeMenu',
    permissionScopes.map((scope) => renderScopeItem(card, scope)),
    { ariaLabel: 'Save the rule to', role: 'listbox' },
  )

const permissionLineClasses: Readonly<Record<DiffLine['type'], string>> = {
  added: 'ClaudePermissionLineAdded',
  context: 'ClaudePermissionLineContext',
  removed: 'ClaudePermissionLineRemoved',
}

const permissionLineSigns: Readonly<Record<DiffLine['type'], string>> = { added: '+', context: ' ', removed: '-' }

// A line of the change, with its number in the file when it is known.
const renderDiffLine = (line: Readonly<DiffLine>): TreeNode =>
  div(`ClaudePermissionLine ${permissionLineClasses[line.type]}`, [
    ...(line.lineNumber === undefined ? [] : [span('ClaudePermissionNumber', String(line.lineNumber))]),
    span('ClaudePermissionSign', permissionLineSigns[line.type]),
    span('ClaudePermissionText', line.text),
  ])

const renderHunks = (hunks: readonly DiffHunk[]): TreeNode[] => hunks.flatMap((hunk) => hunk.lines.map(renderDiffLine))

// The chevron that collapses or expands the diff of an edit. It points down
// while the diff is shown.
const renderDiffToggle = (card: Readonly<PermissionCardState>): TreeNode => {
  const label = getPermissionDiffToggleLabel(card.collapsed)
  return element(
    VirtualDomElements.Button,
    card.collapsed ? 'ClaudePermissionDiffToggle ClaudePermissionDiffToggleCollapsed' : 'ClaudePermissionDiffToggle',
    [span('ClaudePermissionDiffChevron', '⌄')],
    {
      ariaExpanded: !card.collapsed,
      ariaLabel: label,
      name: permissionDiffToggleName,
      onClick: 'handleClick',
      title: label,
    },
  )
}

// The file of the edit in full, with the number of added and removed lines and
// the chevron, above the change. The lines are numbered once the file of the
// edit has been read.
const renderEdit = (card: Readonly<PermissionCardState>): TreeNode[] => {
  const diff = getPermissionDiff(card.pending)
  const position = card.editPosition
  const hunks = position && card.pending.toolName === 'Edit' ? diff.hunks.map((hunk) => numberEditHunk(hunk, position)) : diff.hunks
  return [
    div('ClaudePermissionHeader', [
      ...(card.pending.filePath ? [span('ClaudePermissionPath', card.pending.filePath)] : []),
      div('ClaudePermissionCount', [span('ClaudePermissionAdded', `+${diff.added}`), span('ClaudePermissionRemoved', `-${diff.removed}`)]),
      renderDiffToggle(card),
    ]),
    ...(card.collapsed ? [] : [div('ClaudePermissionDiff', renderHunks(hunks))]),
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
        ...(isEditPermission(pending) ? renderEdit(card) : renderToolCall(pending)),
        div(
          'ClaudePermissionOptions',
          options.map((option) =>
            option.id === 'allowAlways'
              ? renderAllowAlwaysOption(card, option, !card.submitting && option === focused)
              : renderPermissionOption(option, !card.submitting && option === focused),
          ),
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
