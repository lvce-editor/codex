import type { SlashCommand } from '../SlashCommands/SlashCommands.ts'

export const matchesQuery = (
  candidate: Readonly<SlashCommand>,
  query: string,
): boolean => {
  if (!query) {
    return true
  }
  const label = candidate.label.toLowerCase()
  return (
    candidate.id.startsWith(query) ||
    label.startsWith(query) ||
    label.split(' ').some((word) => word.startsWith(query))
  )
}
