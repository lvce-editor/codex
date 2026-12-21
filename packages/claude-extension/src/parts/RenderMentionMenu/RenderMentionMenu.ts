import type { ClaudeViewState } from '../Render/Render.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getMentionMenuItems } from '../GetMentionMenuItems/GetMentionMenuItems.ts'
import { getMentionQuery } from '../GetMentionQuery/GetMentionQuery.ts'
import { getMentionSelectedIndex } from '../GetMentionSelectedIndex/GetMentionSelectedIndex.ts'
import { isMentionMenuOpen } from '../IsMentionMenuOpen/IsMentionMenuOpen.ts'
import { mentionMenuTitle } from '../MentionMenu/MentionMenu.ts'
import { renderMentionItem } from '../RenderMentionItem/RenderMentionItem.ts'
import { span } from '../Span/Span.ts'

/**
The @ picker above the composer. The arrow keys move the highlight while the
prompt keeps the focus. Without a matching file, it says that no file matches.
*/
export const renderMentionMenu = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!isMentionMenuOpen(state)) {
    return []
  }
  const items = getMentionMenuItems(state)
  if (items.length === 0) {
    return [div('ClaudeMenu ClaudeMentionMenu', [span('ClaudeMentionEmpty', 'No files found')], { ariaLabel: mentionMenuTitle, role: 'listbox' })]
  }
  const query = getMentionQuery(state.prompt) ?? ''
  const selectedIndex = getMentionSelectedIndex(state.mentionMenu.selectedIndex, items.length)
  return [
    div(
      'ClaudeMenu ClaudeMentionMenu',
      items.map((path, index) => renderMentionItem(path, query, index === selectedIndex, index)),
      {
        ariaActivedescendant: `ClaudeMentionItem-${selectedIndex}`,
        ariaLabel: mentionMenuTitle,
        role: 'listbox',
      },
    ),
  ]
}
