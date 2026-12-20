import type { ClaudeViewState } from '../Render/Render.ts'
import type { SlashCommand, SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import { getCliMenuItems } from '../GetCliMenuItems/GetCliMenuItems.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { slashCommands } from '../SlashCommands/SlashCommands.ts'

const matchesQuery = (command: Readonly<SlashCommand>, query: string): boolean =>
  command.label.toLowerCase().includes(query) || command.id.toLowerCase().includes(query)

// An action whose CLI command is exactly the query, such as /help for the
// Slash commands action, comes before actions that only contain the query.
const isExactMatch = (command: Readonly<SlashCommand>, query: string): boolean => command.cliName === query

/**
The commands that match the query of the prompt, or none when the prompt is not
a slash command or the menu was dismissed for it. The actions of the extension
come first, followed by the commands of the Claude CLI. Like in the Claude
Code VS Code extension, some actions are only listed for a typed query.
*/
export const getSlashMenuItems = (state: Readonly<ClaudeViewState>): readonly SlashMenuItem[] => {
  const query = getSlashQuery(state.prompt)
  if (query === undefined || state.prompt === state.slashMenu.dismissedPrompt) {
    return []
  }
  const actions = slashCommands
    .filter((command) => (query ? matchesQuery(command, query) : !command.filterOnly))
    .toSorted((a, b) => Number(isExactMatch(b, query)) - Number(isExactMatch(a, query)))
    .map(
      (command): SlashMenuItem => ({
        ...(command.id === 'fastMode' && { checked: state.selectedFastMode }),
        description: command.description,
        id: command.id,
        label: command.label,
        section: command.section,
        source: '',
      }),
    )
  return [...actions, ...getCliMenuItems(state.cliCommands, query)]
}
