import type { CodexThread } from '../CodexTypes/CodexTypes.ts'

export const getTitle = (thread: Readonly<CodexThread>): string =>
  thread.name || thread.preview || 'Untitled session'
