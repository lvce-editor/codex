import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'

// A stand-in for the `claude` CLI used by tests. It writes the output of
// MockClaudeOutput, which the in-memory mock in the extension worker shares.

export const decodeMockData = (value: string | undefined): MockClaudeData => {
  if (!value) {
    return {}
  }
  return JSON.parse(
    Buffer.from(value, 'base64url').toString('utf8'),
  ) as MockClaudeData
}
