export const getClaudeArgs = (sessionId?: string): readonly string[] => [
  '-p',
  '--output-format',
  'stream-json',
  '--verbose',
  '--include-partial-messages',
  ...(sessionId ? ['--resume', sessionId] : []),
]
