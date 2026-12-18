import type { CliCommand } from '../ClaudeTypes/ClaudeTypes.ts'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import { cliCommandPrefix, cliCommandSection, slashCommands } from '../SlashCommands/SlashCommands.ts'

// Commands of the CLI that an action of the extension replaces.
const replacedNames: ReadonlySet<string> = new Set(slashCommands.map((command) => command.cliName).filter((name) => name !== undefined))

/**
How well a command matches the query, from 0 for the best match, or -1 when
it does not match. Like the Claude Code VS Code extension, a name that starts
with the query comes first, then names and then descriptions that contain it.
*/
const getMatchRank = (command: Readonly<CliCommand>, query: string): number => {
  const name = command.name.toLowerCase()
  if (name.startsWith(query)) {
    return 0
  }
  if (name.includes(query)) {
    return 1
  }
  if (command.description.toLowerCase().includes(query)) {
    return 2
  }
  return -1
}

const toMenuItem = (command: Readonly<CliCommand>): SlashMenuItem => ({
  description: command.description,
  id: `${cliCommandPrefix}${command.name}`,
  label: `/${command.name}`,
  section: cliCommandSection,
  source: command.source,
})

/**
The commands of the Claude CLI that match the lowercase query, without
duplicates and commands that an action of the extension replaces.
*/
export const getCliMenuItems = (commands: readonly CliCommand[], query: string): readonly SlashMenuItem[] => {
  const names = new Set<string>()
  const ranked: { readonly command: CliCommand; readonly rank: number }[] = []
  for (const command of commands) {
    if (names.has(command.name) || replacedNames.has(command.name)) {
      continue
    }
    names.add(command.name)
    const rank = getMatchRank(command, query)
    if (rank !== -1) {
      ranked.push({ command, rank })
    }
  }
  // The sort is stable, so commands of the same rank keep the order of the CLI.
  return ranked.toSorted((a, b) => a.rank - b.rank).map(({ command }) => toMenuItem(command))
}
