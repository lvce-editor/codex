// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { AddMenuItem } from '../Attachments/Attachments.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { getAddMenuItemId } from '../GetAddMenuItemId/GetAddMenuItemId.ts'
import { span } from '../Span/Span.ts'

/**
An item of the + menu: its icon, its label and, like in the Claude Code VS
Code extension, a secondary text that says where the file comes from.
*/
export const renderAddMenuItem = (item: Readonly<AddMenuItem>, selected: boolean): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected ? 'ClaudeMenuItem ClaudeAddMenuItem ClaudeMenuItemSelected ClaudeAddMenuItemSelected' : 'ClaudeMenuItem ClaudeAddMenuItem',
    [
      span(`ClaudeAddMenuIcon ClaudeAddMenuIcon-${item.id}`, ''),
      span('ClaudeAddMenuItemLabel', item.label),
      span('ClaudeAddMenuItemDescription', item.description),
    ],
    {
      id: getAddMenuItemId(item.id),
      name: `addMenu:${item.id}`,
      onClick: 'handleClick',
      role: 'menuitem',
      tabIndex: -1,
      title: `${item.label} — ${item.description}`,
    },
  )
