import type { ClaudeViewState } from '../Render/Render.ts'
import type { SlashCommand, SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import { getCliMenuItems } from '../GetCliMenuItems/GetCliMenuItems.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { slashCommands } from '../SlashCommands/SlashCommands.ts'

// An action also matches the start of the command of the CLI that it replaces,
// such as "bt" for /btw, since that command is not listed itself.
const matchesQuery = (command: Readonly<SlashCommand>, query: string): boolean =>
  command.label.toLowerCase().includes(query) || command.id.toLowerCase().includes(query) || Boolean(command.cliName?.startsWith(query))

// An action whose CLI command is exactly the query, such as /help for the
// Slash commands action, comes before actions that only contain the query.
const isExactMatch = (command: Readonly<SlashCommand>, query: string): boolean => command.cliName === query

/**
The commands that match the query of the prompt, or none when the prompt is not
a slash command or the menu was dismissed for it. The actions of the extension
come first, followed by the commands of the Claude CLI. Like in the Claude
Code VS Code extension, some actions are only listed for a typed query. When
the / button opened the menu for a prompt without a slash command, the menu
lists the commands of a bare slash. The
section of an exact match comes first as a whole, so that each section is shown
once.
*/
export const getSlashMenuItems = (state: Readonly<ClaudeViewState>): readonly SlashMenuItem[] => {
  const query = getSlashQuery(state.prompt) ?? (state.slashMenu.openedByButton ? '' : undefined)
  if (query === undefined || state.prompt === state.slashMenu.dismissedPrompt) {
    return []
  }
  const matching = slashCommands.filter((command) => (query ? matchesQuery(command, query) : !command.filterOnly))
  const actions = matching
    .toSorted((a, b) => Number(isExactMatch(b, query)) - Number(isExactMatch(a, query)))
    .map(
      (command): SlashMenuItem => ({
        description: command.description,
        id: command.id,
        label: command.label,
        section: command.section,
        source: '',
      }),
    )
  const items = [...actions, ...getCliMenuItems(state.cliCommands, query)]
  const exactMatch = matching.find((command) => isExactMatch(command, query))
  if (!exactMatch) {
    return items
  }
  return [...items.filter((item) => item.section === exactMatch.section), ...items.filter((item) => item.section !== exactMatch.section)]
}
