import type { ClaudeViewState } from '../Render/Render.ts'
import type { SlashCommand } from '../SlashCommands/SlashCommands.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { slashCommands } from '../SlashCommands/SlashCommands.ts'

/**
The commands that match the query of the prompt, or none when the prompt is not
a slash command or the menu was dismissed for it.
*/
export const getSlashMenuItems = (
  state: Readonly<ClaudeViewState>,
): readonly SlashCommand[] => {
  const query = getSlashQuery(state.prompt)
  if (query === undefined || state.prompt === state.slashMenu.dismissedPrompt) {
    return []
  }
  return slashCommands.filter(
    (command) =>
      command.label.toLowerCase().includes(query) ||
      command.id.toLowerCase().includes(query),
  )
}
