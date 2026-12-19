import { formatFileReference } from '../FormatFileReference/FormatFileReference.ts'
import { mentionQueryRegex } from '../MentionMenu/MentionMenu.ts'

/**
Replaces the @ mention being typed at the end of the prompt with a mention of
the file, followed by a space, so that the prompt is not sent yet.
*/
export const applyMentionCompletion = (prompt: string, path: string): string => {
  const reference = formatFileReference(path)
  // A function replacer keeps $ characters of the path as they are.
  return prompt.replace(mentionQueryRegex, (_match, before: string) => `${before}${reference} `)
}
