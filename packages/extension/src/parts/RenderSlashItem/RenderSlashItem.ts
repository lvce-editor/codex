// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const renderSlashItem = (
  item: Readonly<SlashMenuItem>,
  selected: boolean,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected ? 'CodexSlashItem CodexSlashItemSelected' : 'CodexSlashItem',
    [
      span(`CodexSlashIcon CodexSlashIcon-${item.icon}`, ''),
      span('CodexSlashLabel', item.label),
      span('CodexSlashDescription', item.description),
      ...(item.hasSubmenu ? [span('CodexSlashChevron', '›')] : []),
      ...(item.checked ? [span('CodexSlashCheck', '✓')] : []),
    ],
    {
      ariaSelected: selected,
      name: `slash:${item.id}`,
      onClick: 'handleClick',
      role: 'option',
      title: item.description
        ? `${item.label} — ${item.description}`
        : item.label,
    },
  )
