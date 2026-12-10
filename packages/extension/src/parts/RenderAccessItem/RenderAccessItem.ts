// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { AccessMenuItem } from '../AccessModes/AccessModes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getAccessItemId } from '../GetAccessItemId/GetAccessItemId.ts'
import { span } from '../Span/Span.ts'

/**
The menu keeps the focus while the arrow keys move the highlight, like the
recent chats search field, so that Enter accepts the highlighted mode.
*/
export const renderAccessItem = (
  item: Readonly<AccessMenuItem>,
  selected: boolean,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    [
      'CodexAccessItem',
      ...(selected ? ['CodexAccessItemSelected'] : []),
      ...(item.checked ? ['CodexAccessItemChecked'] : []),
    ].join(' '),
    [
      element(
        VirtualDomElements.Span,
        `CodexAccessIcon CodexAccessIcon-${item.id}`,
        [],
        { ariaHidden: true },
      ),
      div('CodexAccessText', [
        span('CodexAccessItemLabel', item.label),
        span('CodexAccessItemDescription', item.description),
      ]),
      ...(item.checked
        ? [
            element(VirtualDomElements.Span, 'CodexAccessCheck', [], {
              ariaHidden: true,
            }),
          ]
        : []),
    ],
    {
      ariaChecked: item.checked,
      id: getAccessItemId(item.id),
      name: `access:${item.id}`,
      onClick: 'handleClick',
      role: 'menuitemradio',
      tabIndex: -1,
      title: `${item.label} — ${item.description}`,
    },
  )
