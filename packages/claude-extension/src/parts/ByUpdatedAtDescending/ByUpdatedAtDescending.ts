import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'

export const byUpdatedAtDescending = (
  a: Readonly<ClaudeChat>,
  b: Readonly<ClaudeChat>,
): number => b.updatedAt - a.updatedAt
