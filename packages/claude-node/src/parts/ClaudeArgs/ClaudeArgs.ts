// cspell:ignore ultracode

/**
Permission modes the Claude CLI accepts from the picker. `bypassPermissions`
and `dontAsk` are deliberately not offered by the extension, so the RPC
boundary rejects them.
*/
export const permissionModes: readonly string[] = ['acceptEdits', 'auto', 'default', 'plan']

// cspell:ignore xhigh

/**
Model aliases of the Claude CLI, which always use its latest model of that
family. Without a choice the CLI picks its default model.
*/
export const models: readonly string[] = ['fable', 'opus', 'sonnet', 'haiku']

/**
Effort levels of the Claude CLI. Without a choice the CLI uses its default.
*/
export const efforts: readonly string[] = ['low', 'medium', 'high', 'xhigh', 'max']

export interface ClaudeArgsOptions {
  readonly effort?: string
  readonly fastMode?: boolean
  readonly forkSession?: boolean
  readonly model?: string
  readonly noSessionPersistence?: boolean
  readonly outputStyle?: string
  readonly permissionMode?: string
  readonly resumeSessionAt?: string
  readonly sessionId?: string
  // False turns off extended thinking; otherwise the CLI uses its default.
  readonly thinking?: boolean
  readonly ultracode?: boolean
}

// Session and message ids are passed as arguments, so they must not look
// like options of the CLI.
const idRegex = /^\w[\w-]*$/

export const assertId = (value: string, name: string): void => {
  if (!idRegex.test(value)) {
    throw new Error(`Invalid ${name}: ${value}`)
  }
}

const assertClaudeArgs = ({ effort, forkSession, model, permissionMode, resumeSessionAt, sessionId }: Readonly<ClaudeArgsOptions>): void => {
  if (permissionMode && !permissionModes.includes(permissionMode)) {
    throw new Error(`Unknown permission mode: ${permissionMode}`)
  }
  if (model && !models.includes(model)) {
    throw new Error(`Unknown model: ${model}`)
  }
  if (effort && !efforts.includes(effort)) {
    throw new Error(`Unknown effort: ${effort}`)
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
}

/**
The `--settings` option of the CLI with the settings that a run changes, or no
arguments when it changes none.
*/
const getSettingsArgs = ({
  fastMode,
  outputStyle,
  ultracode,
}: {
  readonly fastMode?: boolean | undefined
  readonly outputStyle?: string | undefined
  readonly ultracode?: boolean | undefined
}): readonly string[] => {
  const settings = {
    ...(ultracode && { ultracode: true }),
    ...(outputStyle && { outputStyle }),
    ...(fastMode && { fastMode: true }),
  }
  return Object.keys(settings).length > 0 ? ['--settings', JSON.stringify(settings)] : []
}

/**
The prompt is written as a stream-json user message, so the extension knows
its uuid in the session. Rewinding code to the prompt needs that uuid.

With `--permission-prompt-tool stdio`, the CLI asks for permissions with
can_use_tool control requests on stdout, like the Claude Agent SDK. Only then
does it offer the AskUserQuestion tool, whose answers come from the user.
*/
export const getClaudeArgs = (options: Readonly<ClaudeArgsOptions> = {}): readonly string[] => {
  assertClaudeArgs(options)
  const { effort, fastMode, forkSession, model, noSessionPersistence, outputStyle, permissionMode, resumeSessionAt, sessionId, thinking, ultracode } =
    options
  return [
    '-p',
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
    '--permission-prompt-tool',
    'stdio',
    ...(permissionMode ? ['--permission-mode', permissionMode] : []),
    ...(model ? ['--model', model] : []),
    ...(effort ? ['--effort', effort] : []),
    // Like the Thinking switch of the Claude Code VS Code extension, thinking is
    // on by default. Only turning it off adds an option, so the CLI keeps its
    // default thinking, and older versions of the CLI still start.
    ...(thinking === false ? ['--thinking', 'disabled'] : []),
    // Ultracode, the output style and fast mode are settings of the CLI. Like
    // the Claude Code VS Code extension, Ultracode and fast mode are on only when
    // set, and the CLI reports whether they can take effect, such as fast mode
    // for a model that has none.
    ...getSettingsArgs({ fastMode, outputStyle, ultracode }),
    ...(sessionId ? ['--resume', sessionId] : []),
    ...(resumeSessionAt ? ['--resume-session-at', resumeSessionAt] : []),
    ...(forkSession ? ['--fork-session'] : []),
    // A side question of /btw is not saved, so it is not listed in the session
    // history.
    ...(noSessionPersistence ? ['--no-session-persistence'] : []),
  ]
}

/**
Arguments of `claude -p --resume <session> --rewind-files <prompt>`, which
restores the files edited since the prompt and exits.
*/
export const getRewindFilesArgs = (sessionId: string, promptId: string): readonly string[] => {
  assertId(sessionId, 'session id')
  assertId(promptId, 'prompt id')
  return ['-p', '--resume', sessionId, '--rewind-files', promptId]
}

/**
The prompt of the Claude CLI's own /usage command. The CLI answers it without
asking the model, so it does not count towards the usage it reports.
*/
export const usageCommand = '/usage'

/**
Arguments of `claude -p /usage`, which prints the plan usage as a JSON result
without saving a session.
*/
export const getUsageArgs = (): readonly string[] => ['-p', usageCommand, '--output-format', 'json', '--no-session-persistence']

/**
Arguments of the CLI to answer control requests on stdin, such as the
initialize request that lists its commands. Without a prompt the CLI exits
when stdin ends, without asking the model or saving a session.
*/
export const getCommandsArgs = (): readonly string[] => [
  '-p',
  '--input-format',
  'stream-json',
  '--output-format',
  'stream-json',
  '--verbose',
  '--no-session-persistence',
]

/**
Arguments of the CLI to answer the get_context_usage control request for a
session: the CLI resumes it, without saving it again, so the messages of the
chat are counted. The model decides the size of the context window.
*/
export const getContextUsageArgs = ({
  model,
  sessionId,
}: {
  readonly model?: string | undefined
  readonly sessionId?: string | undefined
}): readonly string[] => {
  if (model && !models.includes(model)) {
    throw new Error(`Unknown model: ${model}`)
  }
  if (sessionId) {
    assertId(sessionId, 'session id')
  }
  return [...getCommandsArgs(), ...(model ? ['--model', model] : []), ...(sessionId ? ['--resume', sessionId] : [])]
}
