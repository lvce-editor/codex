import { mentionQueryRegex } from '../MentionMenu/MentionMenu.ts'

/**
Returns the text after the @ that starts the last word of a prompt, or
undefined when the prompt does not end with a mention being typed.
*/
export const getMentionQuery = (prompt: string): string | undefined => {
  const match = mentionQueryRegex.exec(prompt)
  return match ? match[2] : undefined
}
