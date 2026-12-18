import type { ClaudeViewState } from '../Render/Render.ts'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import { getCliMenuItems } from '../GetCliMenuItems/GetCliMenuItems.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { slashCommands } from '../SlashCommands/SlashCommands.ts'

/**
The commands that match the query of the prompt, or none when the prompt is not
a slash command or the menu was dismissed for it. The actions of the extension
come first, followed by the commands of the Claude CLI.
*/
export const getSlashMenuItems = (state: Readonly<ClaudeViewState>): readonly SlashMenuItem[] => {
  const query = getSlashQuery(state.prompt)
  if (query === undefined || state.prompt === state.slashMenu.dismissedPrompt) {
    return []
  }
  const actions = slashCommands
    .filter((command) => command.label.toLowerCase().includes(query) || command.id.toLowerCase().includes(query))
    .map(
      (command): SlashMenuItem => ({
        description: command.description,
        id: command.id,
        label: command.label,
        section: command.section,
        source: '',
      }),
    )
  return [...actions, ...getCliMenuItems(state.cliCommands, query)]
}
