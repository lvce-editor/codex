import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { FuzzyRange } from '../FuzzyMatch/FuzzyMatch.ts'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
What a row of the / menu shows after its description, such as the current
model or an on/off switch, and whether the switch is on.
*/
export interface SlashItemExtras {
  readonly checked?: boolean
  readonly trailing?: readonly TreeNode[]
}

const getTitle = (command: Readonly<SlashMenuItem>): string => {
  const source = command.source ? ` (${command.source})` : ''
  return command.description ? `${command.label} — ${command.description}${source}` : `${command.label}${source}`
}

// The label as text, with the characters that match the typed query in their own
// spans, so that they can be shown in bold.
const renderLabel = (label: string, matches: readonly FuzzyRange[] | undefined): TreeNode => {
  if (!matches || matches.length === 0) {
    return span('ClaudeSlashItemLabel', label)
  }
  const children: TreeNode[] = []
  let position = 0
  for (const range of matches) {
    if (range.start > position) {
      children.push(textNode(label.slice(position, range.start)))
    }
    children.push(span('ClaudeSlashItemLabelMatch', label.slice(range.start, range.end)))
    position = range.end
  }
  if (position < label.length) {
    children.push(textNode(label.slice(position)))
  }
  return element(VirtualDomElements.Span, 'ClaudeSlashItemLabel', children)
}

export const renderSlashItem = (command: Readonly<SlashMenuItem>, selected: boolean, extras: Readonly<SlashItemExtras> = {}): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected ? 'ClaudeMenuItem ClaudeSlashItem ClaudeMenuItemSelected ClaudeSlashItemSelected' : 'ClaudeMenuItem ClaudeSlashItem',
    [
      renderLabel(command.label, command.matches),
      ...(command.description ? [span('ClaudeSlashItemDescription', command.description)] : []),
      ...(command.source ? [span('ClaudeSlashItemSource', `(${command.source})`)] : []),
      ...(extras.trailing ?? []),
    ],
    {
      ...(extras.checked !== undefined && { ariaChecked: extras.checked }),
      ariaSelected: selected,
      id: `ClaudeSlashItem-${command.id}`,
      name: `slash:${command.id}`,
      onClick: 'handleClick',
      role: 'option',
      tabIndex: -1,
      title: getTitle(command),
    },
  )
