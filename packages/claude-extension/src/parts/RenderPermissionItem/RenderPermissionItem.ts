// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PermissionMenuItem } from '../PermissionModes/PermissionModes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getPermissionItemId } from '../GetPermissionItemId/GetPermissionItemId.ts'
import { renderPermissionIcon } from '../RenderPermissionIcon/RenderPermissionIcon.ts'
import { span } from '../Span/Span.ts'

export const renderPermissionItem = (item: Readonly<PermissionMenuItem>, selected: boolean): TreeNode =>
  element(
    VirtualDomElements.Button,
    [
      'ClaudeMenuItem',
      'ClaudePermissionItem',
      ...(selected ? ['ClaudeMenuItemSelected', 'ClaudePermissionItemSelected'] : []),
      ...(item.checked ? ['ClaudePermissionItemChecked'] : []),
    ].join(' '),
    [
      renderPermissionIcon(item.id),
      div('ClaudePermissionText', [span('ClaudePermissionItemLabel', item.label), span('ClaudePermissionItemDescription', item.description)]),
      ...(item.checked ? [span('ClaudePermissionCheck', '✓')] : []),
    ],
    {
      ariaChecked: item.checked,
      id: getPermissionItemId(item.id),
      name: `permission:${item.id}`,
      onClick: 'handleClick',
      role: 'menuitemradio',
      tabIndex: -1,
      title: `${item.label} — ${item.description}`,
    },
  )
