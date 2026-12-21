import type { ClaudeViewState } from '../Render/Render.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { getSlashSelectedIndex } from '../GetSlashSelectedIndex/GetSlashSelectedIndex.ts'
import { isSlashMenuOpen } from '../IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { renderSlashMenuItem } from '../RenderSlashMenuItem/RenderSlashMenuItem.ts'
import { slashMenuTitle, slashNoMatchText } from '../SlashCommands/SlashCommands.ts'
import { span } from '../Span/Span.ts'

const renderSectionStart = (section: string, first: boolean): TreeNode[] => {
  const header = span('ClaudeSlashSection', section)
  return first ? [header] : [div('ClaudeSlashSeparator', [], { role: 'separator' }), header]
}

/**
The / menu above the composer. The commands are grouped by section, and like
in the Claude Code VS Code extension a line separates the sections. Only the
sections with matching commands are shown. While a query is typed, the matches
are one list sorted by how well they match, without section headers, like the
filtered menu of the Claude Code VS Code extension. The arrow keys move the
highlight while the prompt keeps the focus. When no command matches the typed
query, a single row says so, and Enter sends the prompt.
*/
export const renderSlashMenu = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!isSlashMenuOpen(state)) {
    return []
  }
  const items = getSlashMenuItems(state)
  if (items.length === 0) {
    return [
      div(
        'ClaudeMenu ClaudeSlashMenu',
        [div('ClaudeSlashNoMatch', [span('ClaudeSlashNoMatchText', slashNoMatchText)], { ariaDisabled: true, role: 'option' })],
        {
          ariaLabel: slashMenuTitle,
          role: 'listbox',
        },
      ),
    ]
  }
  const query = getSlashQuery(state.prompt)
  const filtering = query !== undefined && query !== ''
  const selectedIndex = getSlashSelectedIndex(state.slashMenu.selectedIndex, items.length)
  return [
    div(
      'ClaudeMenu ClaudeSlashMenu',
      items.flatMap((item, index) => {
        const rendered = renderSlashMenuItem(state, item, index === selectedIndex)
        if (filtering || (index > 0 && items[index - 1].section === item.section)) {
          return [rendered]
        }
        return [...renderSectionStart(item.section, index === 0), rendered]
      }),
      {
        ariaActivedescendant: `ClaudeSlashItem-${items[selectedIndex].id}`,
        ariaLabel: slashMenuTitle,
        role: 'listbox',
      },
    ),
  ]
}
