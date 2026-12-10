import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getDescription } from '../GetDescription/GetDescription.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { matchesQuery } from '../MatchesQuery/MatchesQuery.ts'
import { slashCommands } from '../SlashCommands/SlashCommands.ts'

export const getCommandItems = (
  state: Readonly<CodexViewState>,
): readonly SlashMenuItem[] => {
  const query = getSlashQuery(state.prompt)
  if (query === undefined) {
    return []
  }
  return slashCommands
    .filter((candidate) => matchesQuery(candidate, query))
    .map((candidate) => ({
      checked: false,
      description: getDescription(state, candidate),
      hasSubmenu: candidate.hasSubmenu,
      icon: candidate.id,
      id: candidate.id,
      label: candidate.label,
    }))
}
