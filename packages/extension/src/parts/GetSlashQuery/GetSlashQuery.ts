import { slashQueryRegex } from '../SlashCommands/SlashCommands.ts'

export const getSlashQuery = (prompt: string): string | undefined => {
  const match = slashQueryRegex.exec(prompt)
  return match ? match[1].toLowerCase() : undefined
}
