import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

const getTitle = (command: Readonly<SlashMenuItem>): string => {
  const source = command.source ? ` (${command.source})` : ''
  return command.description ? `${command.label} — ${command.description}${source}` : `${command.label}${source}`
}

// The switch of an action that turns a mode on or off, like the switches of the
// Model menu.
const renderSwitch = (checked: boolean): TreeNode => div(checked ? 'ClaudeModelSwitch ClaudeModelSwitchOn' : 'ClaudeModelSwitch', [])

export const renderSlashItem = (command: Readonly<SlashMenuItem>, selected: boolean): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected ? 'ClaudeSlashItem ClaudeSlashItemSelected' : 'ClaudeSlashItem',
    [
      span('ClaudeSlashItemLabel', command.label),
      ...(command.description ? [span('ClaudeSlashItemDescription', command.description)] : []),
      ...(command.source ? [span('ClaudeSlashItemSource', `(${command.source})`)] : []),
      ...(command.checked === undefined ? [] : [renderSwitch(command.checked)]),
    ],
    {
      ...(command.checked !== undefined && { ariaChecked: command.checked }),
      ariaSelected: selected,
      id: `ClaudeSlashItem-${command.id}`,
      name: `slash:${command.id}`,
      onClick: 'handleClick',
      role: 'option',
      tabIndex: -1,
      title: getTitle(command),
    },
  )
