import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { renderMatchedText } from '../RenderMatchedText/RenderMatchedText.ts'
import { span } from '../Span/Span.ts'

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

export const renderSlashItem = (command: Readonly<SlashMenuItem>, selected: boolean, extras: Readonly<SlashItemExtras> = {}): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected ? 'ClaudeMenuItem ClaudeSlashItem ClaudeMenuItemSelected ClaudeSlashItemSelected' : 'ClaudeMenuItem ClaudeSlashItem',
    [
      renderMatchedText('ClaudeSlashItemLabel', 'ClaudeSlashItemLabelMatch', command.label, command.matches),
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
