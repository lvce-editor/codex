import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'

export const createStreamState = (): StreamState => ({
  apiError: '',
  backgroundAgentIds: [],
  blocks: [],
  error: '',
  fastModeState: '',
  hasResult: false,
  isError: false,
  lastMessageId: '',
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
