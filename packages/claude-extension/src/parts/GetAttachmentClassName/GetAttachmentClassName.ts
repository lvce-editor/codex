import { isFolderAttachment } from '../IsFolderAttachment/IsFolderAttachment.ts'

/**
The class of an attachment chip. Folder chips get their own class, so that
they look different from file chips.
*/
export const getAttachmentClassName = (path: string): string =>
  isFolderAttachment(path) ? 'ClaudeAttachment ClaudeAttachmentFolder' : 'ClaudeAttachment'
