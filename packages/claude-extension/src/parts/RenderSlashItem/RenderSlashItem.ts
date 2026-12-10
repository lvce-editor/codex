import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { SlashCommand } from '../SlashCommands/SlashCommands.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const renderSlashItem = (
  command: Readonly<SlashCommand>,
  selected: boolean,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected ? 'ClaudeSlashItem ClaudeSlashItemSelected' : 'ClaudeSlashItem',
    [
      span('ClaudeSlashItemLabel', command.label),
      span('ClaudeSlashItemDescription', command.description),
    ],
    {
      ariaSelected: selected,
      id: `ClaudeSlashItem-${command.id}`,
      name: `slash:${command.id}`,
      onClick: 'handleClick',
      role: 'option',
      tabIndex: -1,
      title: `${command.label} — ${command.description}`,
    },
  )
