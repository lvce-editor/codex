import { slashQueryRegex } from '../SlashCommands/SlashCommands.ts'

/**
Replaces the slash command being typed at the end of the prompt, such as the
"/mod" of "hello /mod", with the text, and keeps the text before it.
*/
export const replaceSlashQuery = (prompt: string, text: string): string =>
  // A function replacer keeps $ characters of the text as they are.
  prompt.replace(slashQueryRegex, (_match, before: string) => `${before}${text}`)
