import type { ClaudeViewState } from '../Render/Render.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'
import { getSlashSelectedIndex } from '../GetSlashSelectedIndex/GetSlashSelectedIndex.ts'
import { isSlashMenuOpen } from '../IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { renderSlashItem } from '../RenderSlashItem/RenderSlashItem.ts'
import { slashMenuTitle } from '../SlashCommands/SlashCommands.ts'
import { span } from '../Span/Span.ts'

/**
The / menu above the composer. The commands are grouped by section, and the
arrow keys move the highlight while the prompt keeps the focus.
*/
export const renderSlashMenu = (
  state: Readonly<ClaudeViewState>,
): TreeNode[] => {
  if (!isSlashMenuOpen(state)) {
    return []
  }
  const items = getSlashMenuItems(state)
  const selectedIndex = getSlashSelectedIndex(
    state.slashMenu.selectedIndex,
    items.length,
  )
  return [
    div(
      'ClaudeSlashMenu',
      items.flatMap((item, index) => {
        const rendered = renderSlashItem(item, index === selectedIndex)
        return index === 0 || items[index - 1].section !== item.section
          ? [span('ClaudeSlashSection', item.section), rendered]
          : [rendered]
      }),
      {
        ariaActivedescendant: `ClaudeSlashItem-${items[selectedIndex].id}`,
        ariaLabel: slashMenuTitle,
        role: 'listbox',
      },
    ),
  ]
}
