import { whitespaceRegex } from '../Attachments/Attachments.ts'

/**
An @ mention of a workspace relative path. Paths with spaces are quoted, as
the Claude CLI expects.
*/
export const formatFileReference = (path: string): string =>
  whitespaceRegex.test(path) ? `@"${path}"` : `@${path}`
