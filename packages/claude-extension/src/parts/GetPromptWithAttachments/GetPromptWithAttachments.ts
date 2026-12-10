import { formatFileReference } from '../FormatFileReference/FormatFileReference.ts'

/**
The text sent to the Claude CLI: the prompt followed by the attachments.
*/
export const getPromptWithAttachments = (
  prompt: string,
  attachments: readonly string[],
): string =>
  attachments.length > 0
    ? `${prompt}\n\n${attachments.map(formatFileReference).join(' ')}`
    : prompt
