import type { CliCommand } from '../ClaudeTypes/ClaudeTypes.ts'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import { cliCommandPrefix, cliCommandSection, slashCommands } from '../SlashCommands/SlashCommands.ts'

// Commands of the CLI that an action of the extension replaces.
const replacedNames: ReadonlySet<string> = new Set(slashCommands.map((command) => command.cliName).filter((name) => name !== undefined))

const nameStartsRank = 0

const aliasStartsRank = 1

const nameContainsRank = 2

const descriptionContainsRank = 3

/**
The alias of a command that starts with the lowercase query, such as "cost"
for /usage, or undefined. An alias that an action of the extension replaces,
such as "bug" for /feedback, is left out, because the action is listed.
*/
const getMatchingAlias = (command: Readonly<CliCommand>, query: string): string | undefined =>
  query ? command.aliases.find((alias) => alias.toLowerCase().startsWith(query) && !replacedNames.has(alias)) : undefined

/**
How well a command matches the query, from 0 for the best match, or -1 when
it does not match. Like the Claude Code VS Code extension, a name that starts
with the query comes first, then an alias that starts with it, then names and
then descriptions that contain it.
*/
const getMatchRank = (command: Readonly<CliCommand>, query: string): number => {
  const name = command.name.toLowerCase()
  if (name.startsWith(query)) {
    return nameStartsRank
  }
  if (getMatchingAlias(command, query)) {
    return aliasStartsRank
  }
  if (name.includes(query)) {
    return nameContainsRank
  }
  if (command.description.toLowerCase().includes(query)) {
    return descriptionContainsRank
  }
  return -1
}

/**
Whether the typed lowercase query matches the name or an alias of a command,
not only its description. Enter only runs a command that matches like this.
*/
export const isCliCommandNameMatch = (command: Readonly<CliCommand>, query: string): boolean => {
  const rank = getMatchRank(command, query)
  return rank !== -1 && rank !== descriptionContainsRank
}

// A command found by an alias shows it, such as "/usage (cost)", like in the
// Claude Code VS Code extension.
const toMenuItem = (command: Readonly<CliCommand>, alias: string | undefined): SlashMenuItem => ({
  description: command.description,
  id: `${cliCommandPrefix}${command.name}`,
  label: alias ? `/${command.name} (${alias})` : `/${command.name}`,
  section: cliCommandSection,
  source: command.source,
})

/**
The commands of the Claude CLI that match the lowercase query, without
duplicates. A command that an action of the extension replaces, such as
/usage, is only listed for one of its aliases, such as /cost, and then runs
the action.
*/
export const getCliMenuItems = (commands: readonly CliCommand[], query: string): readonly SlashMenuItem[] => {
  const names = new Set<string>()
  const ranked: { readonly item: SlashMenuItem; readonly rank: number }[] = []
  for (const command of commands) {
    if (names.has(command.name)) {
      continue
    }
    names.add(command.name)
    const rank = getMatchRank(command, query)
    if (rank === -1 || (rank !== aliasStartsRank && replacedNames.has(command.name))) {
      continue
    }
    ranked.push({ item: toMenuItem(command, rank === aliasStartsRank ? getMatchingAlias(command, query) : undefined), rank })
  }
  // The sort is stable, so commands of the same rank keep the order of the CLI.
  return ranked.toSorted((a, b) => a.rank - b.rank).map(({ item }) => item)
}
