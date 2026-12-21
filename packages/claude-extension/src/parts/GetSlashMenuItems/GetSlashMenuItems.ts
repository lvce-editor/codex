import type { FuzzyRange } from '../FuzzyMatch/FuzzyMatch.ts'
import type { ClaudeViewState } from '../Render/Render.ts'
import type { RankedSlashMenuItem, SlashCommand, SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import { fuzzyMatch } from '../FuzzyMatch/FuzzyMatch.ts'
import { getRankedCliMenuItems, getCliMenuItems } from '../GetCliMenuItems/GetCliMenuItems.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { getSlashScore, slashCommands, slashMatchTier } from '../SlashCommands/SlashCommands.ts'

// An action also matches the exact CLI command that it replaces, such as
// /output-style for the Output style action, whose label has a space.
const isExactMatch = (command: Readonly<SlashCommand>, query: string): boolean => command.cliName === query

// An action also matches the start of the CLI command that it replaces, like
// an alias of a command of the CLI, such as "bt" for the Side question action
// of /btw, since that command is not listed itself.
const isCliNamePrefixMatch = (command: Readonly<SlashCommand>, query: string): boolean => Boolean(command.cliName?.startsWith(query))

interface ActionMatch {
  readonly matches: readonly FuzzyRange[] | undefined
  readonly score: number
}

/**
How an action matches the lowercase query: by the cliName exactly, then by a
fuzzy match of its label, then by the start of its cliName, then by a fuzzy
match of its id, or undefined when it does not match.
*/
const matchAction = (command: Readonly<SlashCommand>, query: string): ActionMatch | undefined => {
  // A label is a sentence, so its match starts at the start of one of its words.
  const label = fuzzyMatch(command.label, query, true)
  if (isExactMatch(command, query)) {
    return { matches: label?.ranges, score: getSlashScore(slashMatchTier.exact, label?.score ?? 0) }
  }
  if (label) {
    return { matches: label.ranges, score: getSlashScore(slashMatchTier.label, label.score) }
  }
  if (isCliNamePrefixMatch(command, query)) {
    return { matches: undefined, score: getSlashScore(slashMatchTier.alias, 0) }
  }
  const id = fuzzyMatch(command.id, query, true)
  if (id) {
    return { matches: undefined, score: getSlashScore(slashMatchTier.id, id.score) }
  }
  return undefined
}

const toActionItem = (command: Readonly<SlashCommand>, matches: readonly FuzzyRange[] | undefined): SlashMenuItem => ({
  description: command.description,
  id: command.id,
  label: command.label,
  section: command.section,
  source: '',
  ...(matches && { matches }),
})

/**
The actions and the commands that match the typed query. While a query is
typed, the actions and the commands of the CLI are one list sorted by how well
they match, with the best matches first, and the characters that match the
query are highlighted. Without a query the actions come in their sections,
followed by the commands of the CLI.
*/
const getRankedItems = (state: Readonly<ClaudeViewState>, query: string): readonly RankedSlashMenuItem[] => {
  const actions = slashCommands.flatMap((command): RankedSlashMenuItem[] => {
    const match = matchAction(command, query)
    return match ? [{ item: toActionItem(command, match.matches), score: match.score }] : []
  })
  return [...actions, ...getRankedCliMenuItems(state.cliCommands, query)]
}

/**
The commands that match the query of the prompt, or none when the prompt is not
a slash command or the menu was dismissed for it. The actions of the extension
come first, followed by the commands of the Claude CLI. Like in the Claude
Code VS Code extension, some actions are only listed for a typed query. When
the / button opened the menu for a prompt without a slash command, the menu
lists the commands of a bare slash. While a query is typed, the matches are
sorted by score, and the section of an exact match comes first as a whole, so
that each section is shown once.
*/
export const getSlashMenuItems = (state: Readonly<ClaudeViewState>): readonly SlashMenuItem[] => {
  const query = getSlashQuery(state.prompt) ?? (state.slashMenu.openedByButton ? '' : undefined)
  if (query === undefined || state.prompt === state.slashMenu.dismissedPrompt) {
    return []
  }
  if (query === '') {
    const actions = slashCommands.filter((command) => !command.filterOnly).map((command) => toActionItem(command, undefined))
    return [...actions, ...getCliMenuItems(state.cliCommands, query)]
  }
  const items = getRankedItems(state, query)
    .toSorted((a, b) => b.score - a.score)
    .map(({ item }) => item)
  const exactMatch = slashCommands.find((command) => isExactMatch(command, query))
  if (!exactMatch) {
    return items
  }
  return [...items.filter((item) => item.section === exactMatch.section), ...items.filter((item) => item.section !== exactMatch.section)]
}
