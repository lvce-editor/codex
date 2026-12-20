import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'

export const createStreamState = (): StreamState => ({
  apiError: '',
  backgroundAgentIds: [],
  blocks: [],
  contextTokens: -1,
  contextWindow: 0,
  error: '',
  hasResult: false,
  isError: false,
  lastMessageId: '',
  maxOutputTokens: 0,
  model: '',
  output: '',
  promptCacheTtlSeconds: 0,
  promptCacheUsedAt: 0,
  rateLimit: null,
  resultApiError: '',
  sessionId: '',
  streamBlocks: {},
  streamedMessageIds: [],
  toolStartedAt: {},
})
