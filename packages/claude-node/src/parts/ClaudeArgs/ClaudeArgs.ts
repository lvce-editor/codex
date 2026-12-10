/**
Permission modes the Claude CLI accepts from the picker. `bypassPermissions`
and `dontAsk` are deliberately not offered by the extension, so the RPC
boundary rejects them.
*/
export const permissionModes: readonly string[] = [
  'acceptEdits',
  'auto',
  'default',
  'plan',
]

export interface ClaudeArgsOptions {
  readonly forkSession?: boolean
  readonly permissionMode?: string
  readonly resumeSessionAt?: string
  readonly sessionId?: string
}

// Session and message ids are passed as arguments, so they must not look
// like options of the CLI.
const idRegex = /^\w[\w-]*$/

export const assertId = (value: string, name: string): void => {
  if (!idRegex.test(value)) {
    throw new Error(`Invalid ${name}: ${value}`)
  }
}

/**
The prompt is written as a stream-json user message, so the extension knows
its uuid in the session. Rewinding code to the prompt needs that uuid.
*/
export const getClaudeArgs = ({
  forkSession,
  permissionMode,
  resumeSessionAt,
  sessionId,
}: Readonly<ClaudeArgsOptions> = {}): readonly string[] => {
  if (permissionMode && !permissionModes.includes(permissionMode)) {
    throw new Error(`Unknown permission mode: ${permissionMode}`)
  }
  if (sessionId) {
    assertId(sessionId, 'session id')
  }
  if (resumeSessionAt) {
    assertId(resumeSessionAt, 'message id')
  }
  if (!sessionId && (resumeSessionAt || forkSession)) {
    throw new Error('Forking needs the session to fork.')
  }
  return [
    '-p',
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
    ...(permissionMode ? ['--permission-mode', permissionMode] : []),
    ...(sessionId ? ['--resume', sessionId] : []),
    ...(resumeSessionAt ? ['--resume-session-at', resumeSessionAt] : []),
    ...(forkSession ? ['--fork-session'] : []),
  ]
}

/**
Arguments of `claude -p --resume <session> --rewind-files <prompt>`, which
restores the files edited since the prompt and exits.
*/
export const getRewindFilesArgs = (
  sessionId: string,
  promptId: string,
): readonly string[] => {
  assertId(sessionId, 'session id')
  assertId(promptId, 'prompt id')
  return ['-p', '--resume', sessionId, '--rewind-files', promptId]
}
