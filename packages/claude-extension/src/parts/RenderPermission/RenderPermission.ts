import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffHunk } from '../GetMultiEditDiff/GetMultiEditDiff.ts'
import type { PermissionCardState, PermissionOption } from '../PermissionCard/PermissionCard.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getPermissionDiff } from '../GetPermissionDiff/GetPermissionDiff.ts'
import { getPermissionOptionElementId, getPermissionTitle, permissionCardLabel, permissionOptions } from '../PermissionCard/PermissionCard.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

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

/**
The "Make this edit?" card above the composer, like the Claude Code VS Code
extension: the file, the number of added and removed lines, the change, and the
choices to allow the edit, allow all edits of the session, or deny it.
*/
export const renderPermission = (card: Readonly<PermissionCardState> | null): TreeNode[] => {
  if (!card) {
    return []
  }
  const { pending } = card
  const diff = getPermissionDiff(pending)
  const focused = getItemAt(permissionOptions, card.focusIndex)
  const title = getPermissionTitle(pending.filePath)
  return [
    div(
      'ClaudePermission',
      [
        element(VirtualDomElements.H3, 'ClaudePermissionTitle', [textNode(title)]),
        div('ClaudePermissionCount', [span('ClaudePermissionAdded', `+${diff.added}`), span('ClaudePermissionRemoved', `-${diff.removed}`)]),
        div('ClaudePermissionDiff', renderHunks(diff.hunks)),
        div(
          'ClaudePermissionOptions',
          permissionOptions.map((option) => renderPermissionOption(option, !card.submitting && option === focused)),
          { ariaLabel: title, role: 'listbox' },
        ),
      ],
      {
        ariaActivedescendant: focused ? getPermissionOptionElementId(focused.id) : '',
        ariaBusy: card.submitting,
        ariaLabel: permissionCardLabel,
        role: 'group',
        tabIndex: 0,
      },
    ),
  ]
}
