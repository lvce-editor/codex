import type { ClaudeViewState } from '../Render/Render.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'

// A prompt that is a single slash command being typed, such as "/xyz": it
// starts with the slash and has no whitespace.
const slashCommandPromptRegex = /^\/\S+$/

/**
Whether the / menu shows a single "No matching commands" row instead of
closing, like in the Claude Code VS Code extension: no command matches the
typed query, and the prompt still starts with the slash and has no space. A
slash typed in the middle of text, such as "hello /xyz", closes the menu.
*/
export const isSlashNoMatch = (state: Readonly<ClaudeViewState>): boolean =>
  slashCommandPromptRegex.test(state.prompt) && state.prompt !== state.slashMenu.dismissedPrompt && getSlashMenuItems(state).length === 0
