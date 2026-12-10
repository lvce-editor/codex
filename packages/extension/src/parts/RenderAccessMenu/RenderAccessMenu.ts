// cspell:ignore menuitemradio

import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { accessMenuTitle } from '../AccessModes/AccessModes.ts'
import { div } from '../Div/Div.ts'
import { getAccessItemId } from '../GetAccessItemId/GetAccessItemId.ts'
import { getAccessMenuItems } from '../GetAccessMenuItems/GetAccessMenuItems.ts'
import { getAccessMenuSelectedIndex } from '../GetAccessMenuSelectedIndex/GetAccessMenuSelectedIndex.ts'
import { renderAccessItem } from '../RenderAccessItem/RenderAccessItem.ts'
import { span } from '../Span/Span.ts'

/**
The access picker of the Codex VS Code extension: it chooses how Codex
actions are approved in new chats.
*/
export const renderAccessMenu = (
  state: Readonly<CodexViewState>,
): readonly TreeNode[] => {
  if (!state.accessMenu.visible) {
    return []
  }
  const selectedIndex = getAccessMenuSelectedIndex(state)
  const items = getAccessMenuItems(state)
  return [
    div(
      'CodexAccessMenu',
      [
        div('CodexAccessMenuHeader', [
          span('CodexAccessMenuTitle', accessMenuTitle),
        ]),
        ...items.map((item, index) =>
          renderAccessItem(item, index === selectedIndex),
        ),
      ],
      {
        ariaActivedescendant: getAccessItemId(
          items[selectedIndex]?.id || 'ask',
        ),
        ariaLabel: accessMenuTitle,
        role: 'menu',
        tabIndex: 0,
      },
    ),
  ]
}
