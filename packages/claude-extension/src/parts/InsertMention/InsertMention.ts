import { trailingWhitespaceRegex } from '../Attachments/Attachments.ts'
import { formatFileReference } from '../FormatFileReference/FormatFileReference.ts'

/**
Appends an @ mention of the file to the prompt.
*/
export const insertMention = (prompt: string, path: string): string => {
  const separator = !prompt || trailingWhitespaceRegex.test(prompt) ? '' : ' '
  return `${prompt}${separator}${formatFileReference(path)} `
}
