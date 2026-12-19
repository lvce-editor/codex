import type { ClaudeViewState } from '../Render/Render.ts'
import { getMentionQuery } from '../GetMentionQuery/GetMentionQuery.ts'

/**
The picker is open while an @ mention is typed and its files were read. Like
the / menu, it yields to the menus that the user opened, and it stays closed
after Escape until the prompt changes.
*/
export const isMentionMenuOpen = (state: Readonly<ClaudeViewState>): boolean =>
  getMentionQuery(state.prompt) !== undefined &&
  state.mentionFiles !== undefined &&
  state.prompt !== state.mentionMenu.dismissedPrompt &&
  !state.addMenu.visible &&
  !state.permissionMenu.visible &&
  !state.modelMenu.visible &&
  !state.messageMenu.entryId &&
  !state.historyVisible
