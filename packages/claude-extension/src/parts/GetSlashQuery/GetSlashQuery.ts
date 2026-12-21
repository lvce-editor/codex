import { slashQueryRegex } from '../SlashCommands/SlashCommands.ts'

/**
Returns the lowercase query after the slash being typed at the end of a prompt,
or undefined when the prompt does not end with a slash command being typed.
*/
export const getSlashQuery = (prompt: string): string | undefined => {
  const match = slashQueryRegex.exec(prompt)
  return match ? match[2].toLowerCase() : undefined
}
