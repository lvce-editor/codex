import type { ClaudeEntry, RunSnapshot } from '../ClaudeTypes/ClaudeTypes.ts'

// The turn of a chat with the latest output and status of its run.
export const applyRunSnapshot = (entry: Readonly<ClaudeEntry>, snapshot: Readonly<RunSnapshot>): ClaudeEntry => ({
  ...entry,
  blocks: snapshot.blocks,
  ...(snapshot.contextUsage && { contextUsage: snapshot.contextUsage }),
  error: snapshot.error,
  errorDetail: snapshot.errorDetail,
  errorKind: snapshot.errorKind,
  ...(snapshot.messageId && { messageId: snapshot.messageId }),
  output: snapshot.output,
  rateLimit: snapshot.rateLimit,
  ...(snapshot.sessionId && { sessionId: snapshot.sessionId }),
  status: snapshot.status,
})
