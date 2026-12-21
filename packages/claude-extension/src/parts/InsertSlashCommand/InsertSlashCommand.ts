import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { replaceSlashQuery } from '../ReplaceSlashQuery/ReplaceSlashQuery.ts'

const trailingWhitespaceRegex = /\s$/

/**
Puts a slash command, such as "/model ", in the prompt: it replaces the slash
command being typed, or follows the text of a prompt without one, such as
"hello" when the / button opened the menu.
*/
export const insertSlashCommand = (prompt: string, text: string): string => {
  if (getSlashQuery(prompt) !== undefined) {
    return replaceSlashQuery(prompt, text)
  }
  if (!prompt || trailingWhitespaceRegex.test(prompt)) {
    return `${prompt}${text}`
  }
  return `${prompt} ${text}`
}
