// cspell:ignore menuitemradio

import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getSelectedIndex } from '../GetSelectedIndex/GetSelectedIndex.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'
import { renderSlashItem } from '../RenderSlashItem/RenderSlashItem.ts'

export const renderSlashMenu = (
  state: Readonly<CodexViewState>,
): readonly TreeNode[] => {
  const items = getSlashMenuItems(state)
  if (items.length === 0) {
    return []
  }
  const selectedIndex = getSelectedIndex(state)
  return [
    div(
      'CodexSlashMenu',
      items.map((item, index) =>
        renderSlashItem(item, index === selectedIndex),
      ),
      { ariaLabel: 'Slash commands', role: 'listbox' },
    ),
  ]
}
