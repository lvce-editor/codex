import type { SlashCommand } from '../SlashCommands/SlashCommands.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { slashCommands } from '../SlashCommands/SlashCommands.ts'

export const findSlashCommand = (prompt: string): SlashCommand | undefined => {
  const query = getSlashQuery(prompt.trim())
  if (!query) {
    return undefined
  }
  return slashCommands.find(
    (candidate) =>
      candidate.id === query ||
      candidate.label.toLowerCase().replaceAll(' ', '-') === query,
  )
}
