import type { CliCommand } from '../ClaudeTypes/ClaudeTypes.ts'
import type { FuzzyRange } from '../FuzzyMatch/FuzzyMatch.ts'
import type { RankedSlashMenuItem, SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import { fuzzyMatch } from '../FuzzyMatch/FuzzyMatch.ts'
import { cliCommandPrefix, cliCommandSection, getSlashScore, slashCommands, slashMatchTier } from '../SlashCommands/SlashCommands.ts'

// Commands of the CLI that an action of the extension replaces.
const replacedNames: ReadonlySet<string> = new Set(slashCommands.map((command) => command.cliName).filter((name) => name !== undefined))

/**
The alias of a command that starts with the lowercase query, such as "cost"
for /usage, or undefined. An alias that an action of the extension replaces,
such as "bug" for /feedback, is left out, because the action is listed.
*/
const getMatchingAlias = (command: Readonly<CliCommand>, query: string): string | undefined =>
  query ? command.aliases.find((alias) => alias.toLowerCase().startsWith(query) && !replacedNames.has(alias)) : undefined

/**
Whether the typed lowercase query matches the name or an alias of a command,
not only its description. Enter only runs a command that matches like this.
*/
export const isCliCommandNameMatch = (command: Readonly<CliCommand>, query: string): boolean =>
  command.name.toLowerCase().includes(query) || getMatchingAlias(command, query) !== undefined

interface CliCommandMatch {
  readonly alias?: string
  readonly matches?: readonly FuzzyRange[]
  readonly score: number
}

// The label of a command is "/name", or "/name (alias)" for an alias, so the
// characters of the name start after the slash and those of an alias after
// "/name (".
const getNameOffset = 1

const matchCommand = (command: Readonly<CliCommand>, query: string): CliCommandMatch | undefined => {
  const replaced = replacedNames.has(command.name)
  if (query === '') {
    return replaced ? undefined : { score: 0 }
  }
  if (!replaced) {
    const nameMatch = fuzzyMatch(command.name, query)
    if (nameMatch) {
      return {
        matches: nameMatch.ranges.map((range) => ({ end: range.end + getNameOffset, start: range.start + getNameOffset })),
        score: getSlashScore(slashMatchTier.commandName, nameMatch.score),
      }
    }
  }
  const alias = getMatchingAlias(command, query)
  if (alias !== undefined) {
    const aliasMatch = fuzzyMatch(alias, query)
    const aliasOffset = getNameOffset + command.name.length + ' ('.length
    return {
      alias,
      ...(aliasMatch && { matches: aliasMatch.ranges.map((range) => ({ end: range.end + aliasOffset, start: range.start + aliasOffset })) }),
      score: getSlashScore(slashMatchTier.alias, aliasMatch?.score ?? 0),
    }
  }
  if (!replaced && command.description.toLowerCase().includes(query)) {
    return { score: getSlashScore(slashMatchTier.description, 0) }
  }
  return undefined
}

const toMenuItem = (command: Readonly<CliCommand>, match: Readonly<CliCommandMatch>): SlashMenuItem => ({
  description: command.description,
  id: `${cliCommandPrefix}${command.name}`,
  label: match.alias ? `/${command.name} (${match.alias})` : `/${command.name}`,
  section: cliCommandSection,
  source: command.source,
  ...(match.matches && { matches: match.matches }),
})

/**
The commands of the Claude CLI that match the lowercase query, with the score
of each match, without duplicates. A command that an action of the extension
replaces, such as /usage, is only listed for one of its aliases, such as /cost,
and then runs the action.
*/
export const getRankedCliMenuItems = (commands: readonly CliCommand[], query: string): readonly RankedSlashMenuItem[] => {
  const names = new Set<string>()
  const ranked: RankedSlashMenuItem[] = []
  for (const command of commands) {
    if (names.has(command.name)) {
      continue
    }
    names.add(command.name)
    const match = matchCommand(command, query)
    if (match) {
      ranked.push({ item: toMenuItem(command, match), score: match.score })
    }
  }
  return ranked
}

/**
The commands of the Claude CLI that match the lowercase query, best matches
first. The sort is stable, so commands with the same score keep the order of the CLI.
*/
export const getCliMenuItems = (commands: readonly CliCommand[], query: string): readonly SlashMenuItem[] =>
  getRankedCliMenuItems(commands, query)
    .toSorted((a, b) => b.score - a.score)
    .map(({ item }) => item)
