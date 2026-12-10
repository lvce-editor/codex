import { slashQueryRegex } from '../SlashCommands/SlashCommands.ts'

/**
Returns the lowercase query after the slash of a prompt, or undefined when the
prompt is not a slash command.
*/
export const getSlashQuery = (prompt: string): string | undefined => {
  const match = slashQueryRegex.exec(prompt)
  return match ? match[1].toLowerCase() : undefined
}
