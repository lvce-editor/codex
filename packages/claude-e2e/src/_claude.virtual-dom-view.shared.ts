// cspell:ignore backgrounded Sidechain autocompact

import type { TestApi } from '@lvce-editor/test-with-playwright'

type Command = TestApi['Command']

type Locator = TestApi['Locator']

type Expect = TestApi['expect']

type KeyBoard = TestApi['KeyBoard']

interface ComponentInfo {
  readonly moduleId: string
  readonly uid: number
}

export interface MockAccount {
  readonly authMethod?: string
  readonly email?: string
  readonly loggedIn?: boolean
  readonly orgName?: string
  readonly subscriptionType?: string | null
}

/**
A saved session of the Claude CLI, with the lines of its transcript in
~/.claude/projects. On a remote workspace, the node process reads them on the
remote host.
*/
export interface MockSession {
  readonly ageMs?: number
  readonly lines: readonly unknown[]
  readonly sessionId: string
}

/**
How the mock CLI answers prompts that contain a text, instead of the defaults
of the mock data. Like the Claude CLI, the mock CLI keeps the session of a
chat running between prompts: a turn with an exitCode or without a result ends
it, and the next prompt resumes the session in a new process.
*/
export interface MockTurn {
  readonly chunks?: readonly string[]
  readonly delayMs?: number
  readonly events?: readonly unknown[]
  readonly exitCode?: number
  readonly hang?: boolean
  readonly isError?: boolean
  readonly prompt: string
  readonly resultText?: string
  readonly stderr?: string
}

/**
How the mock `claude auth login` of the Sign in button ends. Without an
exitCode it succeeds and the mock account is logged in from then on.
*/
export interface MockLogin {
  readonly delayMs?: number
  readonly exitCode?: number
  readonly stderr?: string
}

// A plugin of the mock CLI, as `claude plugin list --json` prints it.
export interface MockPlugin {
  readonly displayName: string
  readonly enabled: boolean
  readonly id: string
  readonly scope: string
  readonly summary: string
}

export interface MockClaudeData {
  /**
  Reported by the mock `claude auth status --json`. Defaults to Pro.
  */
  readonly account?: MockAccount
  /**
  The title that the CLI generates for the sessions that the mock CLI runs, see
  the ai-title lines of saved sessions. Without it, the sessions have no title.
  */
  readonly aiTitle?: string
  readonly chunks?: readonly string[]
  /**
  The commands of the initialize control response of the mock CLI, see
  cliCommand.
  */
  readonly commands?: readonly unknown[]
  /**
  Why the mock CLI cannot list its commands.
  */
  readonly commandsError?: string
  /**
  The get_context_usage control response of the mock CLI, such as
  mockContextUsage. Without it, the CLI reports an empty context window.
  */
  readonly contextUsage?: unknown
  /**
  Why the mock CLI cannot report its context usage, as an error control
  response.
  */
  readonly contextUsageError?: string
  /**
  The model that the init event of the mock CLI reports when no model is
  chosen, such as `claude-opus-5-5`. A chosen alias such as `haiku` reports
  its mock model, such as `claude-haiku-5-5`.
  */
  readonly defaultModel?: string
  readonly delayMs?: number
  /**
  Stream-json events after the init event; strings are raw lines. After a
  control_request event, the mock CLI waits for its control response and
  writes the tool result that the CLI would write, see askQuestionEvents.
  */
  readonly events?: readonly unknown[]
  readonly exitCode?: number
  /**
  Runs whose prompt contains this text fail with the stderr of the mock CLI.
  The other runs succeed, so that a queued prompt can run after a failure.
  */
  readonly failingPrompt?: string
  /**
  Whether the model of the mock CLI has no fast mode, so that its init event
  reports fast mode off when the settings choose it.
  */
  readonly fastModeUnsupported?: boolean
  /**
  Workspace files offered by the Attach file and Mention file pickers.
  */
  readonly files?: readonly string[]
  /**
  Whether a Claude view that opens focuses its prompt, as it does without mock
  data. Off by default, so that the focus event of an opening view does not
  race with the first steps of a test.
  */
  readonly focusOnOpen?: boolean
  /**
  Why generate_session_title requests fail, as an error control response.
  */
  readonly generatedTitleError?: string
  /**
  The titles that the mock CLI gives to generate_session_title requests, in
  order. A request after the last title gets none.
  */
  readonly generatedTitles?: readonly string[]
  readonly hang?: boolean
  /**
  The get_hooks_listing control response of the mock CLI, such as
  `{ events: [{ name: 'PreToolUse', summary: 'Before tool execution' }], hooks: [{ event: 'PreToolUse', matcher: 'Bash', displayText: 'npm run lint' }] }`.
  Without it, the CLI lists no hooks.
  */
  readonly hooks?: unknown
  /**
  Why the mock CLI cannot list its hooks.
  */
  readonly hooksError?: string
  readonly isError?: boolean
  readonly login?: MockLogin
  // How `claude auth logout` ends, see MockLogin. Without an exitCode it succeeds.
  readonly logout?: MockLogin
  /**
  The MCP servers of the mcp_status control response of the mock CLI, such as
  `[{ name: 'github', status: 'connected', tools: [{ name: 'create_issue' }] }]`.
  Without them, the CLI lists no MCP servers.
  */
  readonly mcpServers?: unknown
  /**
  Why the mock CLI cannot list its MCP servers, as an error control response.
  */
  readonly mcpStatusError?: string
  /**
  The models of the initialize control response of the mock CLI, such as
  mockInitializeModels. Without them, the response has no models.
  */
  readonly models?: readonly unknown[]
  readonly notInstalled?: boolean
  /**
  Why opening a web page fails, such as the help documentation. With mock data,
  the view records the pages that it opens instead of opening the browser, see
  expectOpenedWebPages.
  */
  readonly openWebPageError?: string
  /**
  The output style and the output styles of the initialize control response of
  the mock CLI, such as mockOutputStyles. Without them, the response has none.
  */
  readonly outputStyle?: string
  readonly outputStyles?: readonly string[]
  /**
  The installed plugins that the mock CLI lists for `claude plugin list`.
  */
  readonly plugins?: readonly MockPlugin[]
  /**
  Why the mock CLI cannot list its plugins.
  */
  readonly pluginsError?: string
  /**
  Stream-json events of the nth prompt of a CLI process, instead of events. The
  prompts after the list use events, so a retry of a failed prompt can succeed.
  */
  readonly promptEvents?: readonly (readonly unknown[])[]
  readonly resultText?: string
  /**
  Why the mock `claude --rewind-files` fails.
  */
  readonly rewindError?: string
  readonly sessionId?: string
  /**
  Saved sessions of the Claude CLI in the workspace folder.
  */
  readonly sessions?: readonly MockSession[]
  /**
  How long the view waits for a run to start before it reports that Claude did
  not respond.
  */
  readonly startTimeoutMs?: number
  readonly stderr?: string
  /**
  Writes this many characters of stderr instead, which keeps long output out
  of the arguments of the mock CLI.
  */
  readonly stderrCharacters?: number
  /**
  Prompts that the mock CLI answers differently; the first matching turn wins.
  Follow-up prompts in the same session are answered with
  "[session <id>, prompt <n>] Mock Claude received: <prompt>".
  */
  readonly turns?: readonly MockTurn[]
  /**
  The first start of a run whose prompt contains one of these texts never
  answers, like a call on a lost connection to the node process.
  */
  readonly unansweredStarts?: readonly string[]
  /**
  Behave as if the node process could not start, with this error message.
  */
  readonly unavailable?: string
  /**
  Why the mock /usage command fails.
  */
  readonly usageError?: string
  /**
  The output of the mock /usage command.
  */
  readonly usageText?: string
  /**
  The version of the Claude CLI of the mock /status command.
  */
  readonly version?: string
}

/**
A command of the initialize control response of the Claude CLI, in the format
of claude 2.1.352. Skills and custom commands end their description with
where they come from, such as " (user)". Some commands have aliases, such as
"cost" for /usage in claude 2.1.353.
*/
export const cliCommand = (name: string, description: string, source = '', argumentHint = '', aliases: readonly string[] = []): unknown => ({
  ...(source
    ? { argumentHint, description: `${description} (${source})`, descriptionEnding: ` (${source})`, name, source }
    : { argumentHint, builtin: true, description, name }),
  ...(aliases.length > 0 && { aliases }),
})

// The events below follow `claude -p --output-format stream-json --verbose
// --include-partial-messages`. The not logged in events were captured from
// claude 2.1.339; rate limit and error codes follow SDKRateLimitEvent and
// SDKAssistantMessageError in @anthropic-ai/claude-agent-sdk.

// `parent` is the id of the Agent tool call whose subagent sends the events,
// or null for the main agent.
export const textEvents = (text: string, messageId = 'mock-message-1', parent: string | null = null): readonly unknown[] => [
  {
    event: { message: { id: messageId }, type: 'message_start' },
    parent_tool_use_id: parent,
    type: 'stream_event',
  },
  {
    event: {
      content_block: { text: '', type: 'text' },
      index: 0,
      type: 'content_block_start',
    },
    parent_tool_use_id: parent,
    type: 'stream_event',
  },
  {
    event: {
      delta: { text, type: 'text_delta' },
      index: 0,
      type: 'content_block_delta',
    },
    parent_tool_use_id: parent,
    type: 'stream_event',
  },
]

// The usage of a request that wrote the prompt cache with a one hour lifetime,
// as reported by the Messages API when the response starts.
export const oneHourCacheUsage: Readonly<Record<string, unknown>> = {
  cache_creation: {
    ephemeral_1h_input_tokens: 2048,
    ephemeral_5m_input_tokens: 0,
  },
  cache_creation_input_tokens: 2048,
  cache_read_input_tokens: 0,
  input_tokens: 4,
  output_tokens: 1,
}

export const textEventsWithUsage = (text: string, usage: Readonly<Record<string, unknown>>): readonly unknown[] => [
  {
    event: { message: { id: 'mock-message-1', usage }, type: 'message_start' },
    type: 'stream_event',
  },
  ...textEvents(text).slice(1),
]

// The usage of a request with `usedTokens` input, cache and output tokens.
// With the context window of contextResult, 100,200 tokens use 60 % of the
// context before auto-compact: 200,000 tokens without 20,000 output tokens and
// a 13,000 token buffer.
export const contextUsage = (usedTokens: number): Readonly<Record<string, unknown>> => ({
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: usedTokens - 200,
  input_tokens: 200,
  output_tokens: 0,
})

// A successful result with the context window of the model, as the CLI
// reports it in modelUsage.
export const contextResult = (text: string, model = 'claude-opus-5-5'): unknown => ({
  is_error: false,
  modelUsage: {
    [model]: { contextWindow: 200_000, maxOutputTokens: 32_000 },
  },
  result: text,
  subtype: 'success',
  type: 'result',
})

// The start of a message, which the CLI streams before its content blocks.
export const messageStartEvent = (messageId = 'mock-message-1'): unknown => ({
  event: { message: { id: messageId }, type: 'message_start' },
  parent_tool_use_id: null,
  type: 'stream_event',
})

// The start and the thinking of a thinking block, without its end, so that the
// block still streams. The block is the content block at `index`.
export const thinkingStartEvents = (thinking: string, index = 0): readonly unknown[] => [
  {
    event: {
      content_block: { signature: '', thinking: '', type: 'thinking' },
      index,
      type: 'content_block_start',
    },
    parent_tool_use_id: null,
    type: 'stream_event',
  },
  {
    event: {
      delta: { thinking, type: 'thinking_delta' },
      index,
      type: 'content_block_delta',
    },
    parent_tool_use_id: null,
    type: 'stream_event',
  },
]

// The end of the content block at `index`, which ends a thinking block.
export const contentBlockStopEvent = (index: number): unknown => ({
  event: { index, type: 'content_block_stop' },
  parent_tool_use_id: null,
  type: 'stream_event',
})

// A complete thinking block at `index`.
export const thinkingEvents = (thinking: string, index = 0): readonly unknown[] => [
  ...thinkingStartEvents(thinking, index),
  contentBlockStopEvent(index),
]

// A redacted thinking block at `index`, which has no text.
export const redactedThinkingEvents = (index = 0): readonly unknown[] => [
  {
    event: {
      content_block: { data: 'opaque', type: 'redacted_thinking' },
      index,
      type: 'content_block_start',
    },
    parent_tool_use_id: null,
    type: 'stream_event',
  },
  contentBlockStopEvent(index),
]

// The answer text of the main agent in the content block at `index`, without
// the start of a message, for a message that has other content blocks first.
export const textBlockEvents = (text: string, index = 0): readonly unknown[] => [
  {
    event: {
      content_block: { text: '', type: 'text' },
      index,
      type: 'content_block_start',
    },
    parent_tool_use_id: null,
    type: 'stream_event',
  },
  {
    event: {
      delta: { text, type: 'text_delta' },
      index,
      type: 'content_block_delta',
    },
    parent_tool_use_id: null,
    type: 'stream_event',
  },
]

// A tool call streamed as the second content block of a message.
export const toolUseEvents = (
  id: string,
  name: string,
  input: Readonly<Record<string, unknown>>,
  parent: string | null = null,
): readonly unknown[] => [
  {
    event: {
      content_block: { id, input: {}, name, type: 'tool_use' },
      index: 1,
      type: 'content_block_start',
    },
    parent_tool_use_id: parent,
    type: 'stream_event',
  },
  {
    event: {
      delta: { partial_json: JSON.stringify(input), type: 'input_json_delta' },
      index: 1,
      type: 'content_block_delta',
    },
    parent_tool_use_id: parent,
    type: 'stream_event',
  },
]

/**
The parts of the input of a tool call streamed one after the other, as the
second content block of a message. Each part after the first follows a pause
of the mock CLI, so that a test can see the input while it is still streaming.
*/
export const streamingToolUseEvents = (id: string, name: string, parts: readonly string[], pauseMs: number): readonly unknown[] => [
  {
    event: {
      content_block: { id, input: {}, name, type: 'tool_use' },
      index: 1,
      type: 'content_block_start',
    },
    parent_tool_use_id: null,
    type: 'stream_event',
  },
  ...parts.flatMap((part, index) => [
    ...(index > 0 ? [{ delay_ms: pauseMs, type: 'mock_pause' }] : []),
    {
      event: {
        delta: { partial_json: part, type: 'input_json_delta' },
        index: 1,
        type: 'content_block_delta',
      },
      parent_tool_use_id: null,
      type: 'stream_event',
    },
  ]),
]

export interface MockQuestion {
  readonly header?: string
  readonly multiSelect?: boolean
  readonly options: readonly { readonly description?: string; readonly label: string }[]
  readonly question: string
}

/**
Claude calls the AskUserQuestion tool, and the CLI asks for the answers with a
can_use_tool control request, like `claude -p --permission-prompt-tool stdio`
2.1.352. The mock CLI then waits for the answers.
*/
export const askQuestionEvents = (id: string, questions: readonly MockQuestion[], requestId = 'mock-request-1'): readonly unknown[] => {
  const input = {
    questions: questions.map((question) => ({ header: '', multiSelect: false, ...question })),
  }
  return [
    ...toolUseEvents(id, 'AskUserQuestion', input),
    {
      request: {
        display_name: 'AskUserQuestion',
        input,
        requires_user_interaction: true,
        subtype: 'can_use_tool',
        tool_name: 'AskUserQuestion',
        tool_use_id: id,
      },
      request_id: requestId,
      type: 'control_request',
    },
  ]
}

/**
The tool result of the CLI after the answers, in the wording of claude 2.1.352.
*/
export const answeredQuestionsText = (answers: Readonly<Record<string, string>>): string => {
  const parts: string[] = []
  for (const [question, answer] of Object.entries(answers)) {
    parts.push(`"${question}"="${answer}"`)
  }
  return `Your questions have been answered: ${parts.join(', ')}. You can now continue with these answers in mind.`
}

/**
Claude calls the ExitPlanMode tool, with the inputs of claude 2.1.353, which writes the
plan to a file in ~/.claude/plans first: the tool call of the model can have an
empty input, and the CLI adds the plan and the planFilePath to the input of its
can_use_tool control request.
*/
export const exitPlanModeFileEvents = (
  id: string,
  toolInput: Readonly<Record<string, unknown>>,
  input: Readonly<Record<string, unknown>>,
  requestId = 'mock-plan-request-1',
): readonly unknown[] => {
  return [
    ...toolUseEvents(id, 'ExitPlanMode', toolInput),
    {
      request: {
        display_name: 'ExitPlanMode',
        input,
        subtype: 'can_use_tool',
        tool_name: 'ExitPlanMode',
        tool_use_id: id,
      },
      request_id: requestId,
      type: 'control_request',
    },
  ]
}

/**
Claude calls the ExitPlanMode tool with its plan, and the CLI asks for the
approval with a can_use_tool control request, like `claude -p
--permission-prompt-tool stdio --permission-mode plan` 2.1.353. The mock CLI
then waits for the decision.
*/
export const exitPlanModeEvents = (id: string, plan: string, requestId = 'mock-plan-request-1'): readonly unknown[] =>
  exitPlanModeFileEvents(id, { plan }, { plan }, requestId)

// The tool result of an edit that the user denied; see permissionRequestEvents.
export const permissionDeniedText = 'The user declined to allow this edit.'

/**
A tool call that needs a permission in manual mode, such as Edit: the CLI asks
for it with a can_use_tool control request.
*/
export const permissionRequestEvents = (
  id: string,
  name: string,
  input: Readonly<Record<string, unknown>>,
  requestId = 'mock-permission-request-1',
): readonly unknown[] => [
  ...toolUseEvents(id, name, input),
  {
    request: { display_name: name, input, subtype: 'can_use_tool', tool_name: name, tool_use_id: id },
    request_id: requestId,
    type: 'control_request',
  },
]

/**
A permission update that the CLI suggests with a can_use_tool request, such as
the allow rule `Bash(npm init *)` for the local settings of the project.
*/
export interface MockPermissionSuggestion {
  readonly behavior: string
  readonly destination: string
  readonly rules: readonly { readonly ruleContent?: string; readonly toolName: string }[]
  readonly type: string
}

/**
The suggestion of `claude -p --permission-prompt-tool stdio` 2.1.353 for an
`npm init` command.
*/
export const npmInitSuggestion: MockPermissionSuggestion = {
  behavior: 'allow',
  destination: 'localSettings',
  rules: [{ ruleContent: 'npm init *', toolName: 'Bash' }],
  type: 'addRules',
}

export interface ToolPermissionOptions {
  readonly description?: string
  readonly requestId?: string
  // Without suggestions, the request has no permission_suggestions.
  readonly suggestions?: readonly MockPermissionSuggestion[]
}

/**
A tool call that is not an edit and needs a permission in manual mode, such as
a Bash command or WebFetch: the CLI asks for it with a can_use_tool control
request with the description of the call and the permission updates that it
suggests, like `claude -p --permission-prompt-tool stdio` 2.1.353.
*/
export const toolPermissionEvents = (
  id: string,
  name: string,
  input: Readonly<Record<string, unknown>>,
  { description = '', requestId = 'mock-permission-request-1', suggestions }: ToolPermissionOptions = {},
): readonly unknown[] => [
  ...toolUseEvents(id, name, input),
  {
    request: {
      ...(name === 'Bash' && { decision_reason: 'This command requires approval', decision_reason_type: 'other' }),
      description,
      display_name: name,
      input,
      ...(suggestions && { permission_suggestions: suggestions }),
      subtype: 'can_use_tool',
      tool_name: name,
      tool_use_id: id,
    },
    request_id: requestId,
    type: 'control_request',
  },
]

/**
A Bash command with its description that needs a permission; see
toolPermissionEvents.
*/
export const bashPermissionEvents = (
  id: string,
  command: string,
  description: string,
  options: Readonly<ToolPermissionOptions> = {},
): readonly unknown[] => toolPermissionEvents(id, 'Bash', { command, description }, { description, ...options })

/**
The tool result of a tool call that is not an edit and that the user denied,
in the wording of the Claude CLI.
*/
export const toolPermissionDeniedText = (name: string): string => `Claude requested permissions to use ${name}, but you haven't granted it yet.`

/**
The tool result after the user told Claude what to do instead of a tool call,
in the wording of the Claude CLI.
*/
export const permissionFeedbackText = (feedback: string): string =>
  `The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file). To tell you how to proceed, the user said:\n${feedback}`

/**
The tool result of the CLI after the plan was approved, in the wording of
claude 2.1.353.
*/
export const planApprovedText = 'User has approved your plan. You can now start coding. Start with updating your todo list if applicable'

export const toolResultEvent = (id: string, content: string, isError = false, parent: string | null = null): unknown => ({
  message: {
    content: [
      {
        content,
        ...(isError && { is_error: true }),
        tool_use_id: id,
        type: 'tool_result',
      },
    ],
    role: 'user',
  },
  parent_tool_use_id: parent,
  type: 'user',
})

/**
The result of a successful Edit whose tool_use_result has the structuredPatch
of the CLI: one hunk that starts at oldStart, with its lines prefixed by ' ' for
unchanged, '-' for removed and '+' for added lines.
*/
export const editToolResultEvent = (id: string, oldStart: number, lines: readonly string[]): unknown => ({
  message: {
    content: [
      {
        content: 'The file has been updated successfully.',
        tool_use_id: id,
        type: 'tool_result',
      },
    ],
    role: 'user',
  },
  parent_tool_use_id: null,
  tool_use_result: {
    structuredPatch: [
      {
        lines,
        newLines: lines.filter((line) => !line.startsWith('-')).length,
        newStart: oldStart,
        oldLines: lines.filter((line) => !line.startsWith('+')).length,
        oldStart,
      },
    ],
  },
  type: 'user',
})

// A subagent of the Agent tool reports complete messages, like claude
// 2.1.352, with the id of the Agent tool call as parent_tool_use_id.
export const subagentMessageEvent = (parent: string, content: readonly unknown[]): unknown => ({
  message: { content, id: `mock-subagent-message-${parent}-${JSON.stringify(content).length}`, role: 'assistant' },
  parent_tool_use_id: parent,
  type: 'assistant',
})

export const subagentToolUseEvent = (parent: string, id: string, name: string, input: Readonly<Record<string, unknown>>): unknown =>
  subagentMessageEvent(parent, [{ id, input, name, type: 'tool_use' }])

export const subagentTextEvent = (parent: string, text: string): unknown => subagentMessageEvent(parent, [{ text, type: 'text' }])

/**
The Agent tool call that starts a subagent, streamed like toolUseEvents.
*/
export const agentToolUseEvents = (id: string, description: string, messageId = `mock-agent-message-${id}`): readonly unknown[] => [
  {
    event: { message: { id: messageId }, type: 'message_start' },
    type: 'stream_event',
  },
  ...toolUseEvents(id, 'Agent', { description, prompt: description, subagent_type: 'general-purpose' }),
]

/**
Reported when the subagent of an Agent tool call starts working in the
background, before the tool result that tells it was launched.
*/
export const taskStartedEvent = (toolUseId: string, description: string): unknown => ({
  description,
  is_backgrounded: true,
  subagent_type: 'general-purpose',
  subtype: 'task_started',
  task_id: `task-${toolUseId}`,
  task_type: 'local_agent',
  tool_use_id: toolUseId,
  type: 'system',
})

/**
Reported when the subagent of an Agent tool call finishes, with its report.
*/
export const taskNotificationEvent = (toolUseId: string, status: string, summary: string, durationMs: number): unknown => ({
  status,
  subtype: 'task_notification',
  summary,
  task_id: `task-${toolUseId}`,
  tool_use_id: toolUseId,
  type: 'system',
  usage: { duration_ms: durationMs, tool_uses: 1, total_tokens: 100 },
})

/**
Written by the Claude CLI after it compacted the conversation, after /compact
(`manual`) or when the context window filled up (`auto`).
*/
export const compactBoundaryEvent = (trigger: string, preTokens: number): unknown => ({
  compact_metadata: { pre_tokens: preTokens, trigger },
  subtype: 'compact_boundary',
  type: 'system',
  uuid: 'mock-compact-boundary-1',
})

/**
The user message with the summary that replaced the compacted conversation.
*/
export const compactSummaryEvent = (summary: string): unknown => ({
  isCompactSummary: true,
  message: { content: summary, role: 'user' },
  parent_tool_use_id: null,
  type: 'user',
  uuid: 'mock-compact-summary-1',
})

export const successResult = (text: string): unknown => ({
  is_error: false,
  result: text,
  subtype: 'success',
  type: 'result',
})

export const apiErrorEvents = (error: string, text: string, apiError?: string): readonly unknown[] => [
  {
    error,
    is_api_error_message: true,
    message: {
      content: [{ text, type: 'text' }],
      id: 'synthetic-message-1',
      model: '<synthetic>',
      role: 'assistant',
      type: 'message',
    },
    parent_tool_use_id: null,
    type: 'assistant',
  },
  {
    ...(apiError && { api_error: apiError }),
    is_error: true,
    result: text,
    subtype: 'success',
    type: 'result',
  },
]

export const notLoggedInEvents: readonly unknown[] = apiErrorEvents('authentication_failed', 'Not logged in · Please run /login', 'no_credential')

export const rateLimitEvent = (info: Readonly<Record<string, unknown>>): unknown => ({
  rate_limit_info: info,
  type: 'rate_limit_event',
  uuid: 'mock-rate-limit-1',
})

export const usageLimitEvents = (rateLimitType: string, resetsAt?: number): readonly unknown[] => [
  rateLimitEvent({
    rateLimitType,
    ...(resetsAt && { resetsAt }),
    status: 'rejected',
  }),
  ...apiErrorEvents('rate_limit', "You've hit your usage limit"),
]

export const getViewUid = async (Command: Command): Promise<number> => {
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const components = (await Command.execute('ComponentState.getComponents')) as readonly ComponentInfo[]
  const component = components.find((item) => item.moduleId === 'ExtensionView')
  if (!component) {
    throw new Error('Expected Claude extension view')
  }
  return component.uid
}

export const setPrompt = async (Command: Command, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', 'prompt', value)
}

/**
Types the answer for the Other option of a question.
*/
export const setQuestionOtherText = async (Command: Command, questionIndex: number, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', `questionOther:${questionIndex}`, value)
}

/**
Types into "Tell Claude what to do instead" of the plan card.
*/
export const setPlanFeedback = async (Command: Command, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', 'planFeedback', value)
}

/**
Clicks a block of the plan, such as `planLine:2:2` for its third source line,
which selects it to add a comment.
*/
export const clickPlanLine = async (Command: Command, name: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleViewCommand', 'handlePlanLineClick', name)
}

/**
Types into the comment field for the selected lines of the plan.
*/
export const setPlanComment = async (Command: Command, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', 'planComment', value)
}

/**
Gives the comment field for the selected lines of the plan the focus, as a
click on it does.
*/
export const focusPlanComment = async (Command: Command): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleFocus', 'planComment')
}

/**
Types into "Tell Claude what to do instead" of the permission card.
*/
export const setPermissionFeedback = async (Command: Command, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', 'permissionFeedback', value)
}

/**
Types into the text field of the Feedback dialog of /feedback and /bug.
*/
export const setFeedbackDialogText = async (Command: Command, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', 'feedbackDialogText', value)
}

/**
Gives "Tell Claude what to do instead" of the permission card the focus, as a
click on it does.
*/
export const focusPermissionFeedback = async (Command: Command): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleFocus', 'permissionFeedback')
}

/**
Types into the search field of the session history.
*/
export const setHistoryFilter = async (Command: Command, value: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleInput', 'historyFilter', value)
}

/**
Gives the search field of the session history the focus, as a click on it does.
*/
export const focusHistorySearch = async (Command: Command): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleFocus', 'historyFilter')
}

const searchSessionPrompt = (content: string): Readonly<Record<string, unknown>> => ({
  isSidechain: false,
  message: { content, role: 'user' },
  parentUuid: null,
  timestamp: '2026-12-01T10:00:00.000Z',
  type: 'user',
  uuid: 'p1',
})

const searchSessionReply = (text: string): Readonly<Record<string, unknown>> => ({
  isSidechain: false,
  message: { content: [{ text, type: 'text' }], id: 'message-a1', role: 'assistant' },
  parentUuid: 'p1',
  timestamp: '2026-12-01T10:00:01.000Z',
  type: 'assistant',
  uuid: 'a1',
})

/**
Three saved sessions for the search of the session history, newest first: the
titles are "Fix flaky login", "README outline" and "Sum an array".
*/
export const searchableSessions: readonly MockSession[] = [
  {
    ageMs: 5 * 60_000,
    lines: [searchSessionPrompt('Fix flaky login'), searchSessionReply('It retries the flaky test.')],
    sessionId: 'search-login',
  },
  {
    ageMs: 2 * 3_600_000,
    lines: [searchSessionPrompt('README outline'), searchSessionReply('It has an outline.')],
    sessionId: 'search-outline',
  },
  {
    ageMs: 24 * 3_600_000,
    lines: [searchSessionPrompt('Sum an array'), searchSessionReply('It adds the numbers.')],
    sessionId: 'search-sum',
  },
]

export const clickButton = async (Command: Command, name: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleClick', name)
}

/**
Chooses a mode in the Mode menu, such as plan or manual.
*/
export const selectPermissionMode = async (Command: Command, id: string): Promise<void> => {
  await clickButton(Command, 'togglePermissionMenu')
  await clickButton(Command, `permission:${id}`)
}

/**
A prompt with this many lines, such as the user types with Shift+Enter
between them: "Line 1", "Line 2" and so on.
*/
export const promptLines = (count: number, prefix = 'Line'): string =>
  Array.from({ length: count }, (_, index) => `${prefix} ${index + 1}`).join('\n')

export const answerAfterRenderText = 'Done'

/**
Mock data whose answer arrives a few frames after the prompt. Whether the toggle
of a clamped prompt is shown depends on the scroll timeline of the prompt,
which the browser only updates when it renders a frame, without a DOM mutation
that would check an expectation again. The answer is such a mutation.
*/
export const answerAfterRender: Readonly<MockClaudeData> = {
  chunks: [answerAfterRenderText],
  delayMs: 100,
}

/**
The models that the initialize response of Claude CLI 2.1.353 lists before the
first prompt, with the models that the CLI resolves them to.
*/
export const mockInitializeModels: readonly unknown[] = [
  {
    description: 'Opus 5.5 · For complex work and everyday tasks',
    displayName: 'Default (recommended)',
    resolvedModel: 'claude-opus-5-5',
    value: 'default',
  },
  { description: 'For complex work and everyday tasks', displayName: 'Opus 5.5', resolvedModel: 'claude-opus-5-5', value: 'opus' },
  { description: 'For your toughest challenges', displayName: 'Fable 5.2', resolvedModel: 'claude-fable-5-2', value: 'fable' },
  { description: 'Most efficient for simpler tasks', displayName: 'Sonnet 5.5', resolvedModel: 'claude-sonnet-5-5', value: 'sonnet' },
  { description: 'Fastest for quick answers', displayName: 'Haiku 5.5', resolvedModel: 'claude-haiku-5-5', value: 'haiku' },
]

/**
The output styles that the initialize response of Claude CLI 2.1.353 lists,
with the default style that it uses.
*/
export const mockOutputStyles: readonly string[] = ['default', 'Proactive', 'Concise', 'Explanatory', 'Learning']

/**
A get_context_usage control response like that of Claude CLI 2.1.353, with the
token counts of the Context usage dialog of the Claude Code VS Code extension
screenshot: Opus 5.5 with 36.1k of 400k tokens. The grid of the terminal view
is left out.
*/
export const mockContextUsage = {
  categories: [
    { color: 'promptBorder', id: 'system_prompt', kind: 'used', name: 'System prompt', tokens: 3400 },
    { color: 'inactive', id: 'system_tools', kind: 'used', name: 'System tools', tokens: 12_700 },
    { color: 'inactive', id: 'system_tools_deferred', isDeferred: true, kind: 'deferred', name: 'System tools (deferred)', tokens: 13_602 },
    { color: 'cyan_FOR_SUBAGENTS_ONLY', id: 'mcp_tools', kind: 'used', name: 'MCP tools', tokens: 6600 },
    { color: 'warning', id: 'skills', kind: 'used', name: 'Skills', tokens: 7600 },
    { color: 'purple_FOR_SUBAGENTS_ONLY', id: 'messages', kind: 'used', name: 'Messages', tokens: 4100 },
    { color: 'inactive', id: 'autocompact_buffer', kind: 'buffer', name: 'Autocompact buffer', tokens: 33_000 },
    { color: 'promptBorder', id: 'free_space', kind: 'free', name: 'Free space', tokens: 330_900 },
  ],
  maxTokens: 400_000,
  model: 'claude-opus-5-5',
  percentage: 9,
  totalTokens: 36_100,
}

export const useMockDataAndShowClaude = async (Command: Command, data: Readonly<MockClaudeData> = {}): Promise<void> => {
  await Command.executeExtensionCommand('claude.show', data)
}

export const submitPrompt = async (Command: Command, value: string): Promise<void> => {
  await setPrompt(Command, value)
  await Command.executeExtensionCommand('claude.submit')
}

/**
Checks that the view opened exactly these web pages in the browser since its
mock data was set. The view records a page before it renders the change that
opening it makes, so check an expectation for that change first, such as the
closed / menu or the error message.
*/
export const expectOpenedWebPages = async (Command: Command, expected: readonly string[]): Promise<void> => {
  const expectedText = JSON.stringify(expected)
  const actualText = JSON.stringify(await Command.executeExtensionCommand('claude.getOpenedWebPages'))
  if (actualText !== expectedText) {
    throw new Error(`Expected the opened web pages ${expectedText}, got ${actualText}`)
  }
}

export const focusPrompt = async (Command: Command): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleFocus', 'prompt')
}

/**
Reports the focus of a composer button, like the focus of the keyboard: its
tooltip is shown until the focus moves or Escape hides it.
*/
export const focusComposerButton = async (Command: Command, name: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleFocus', name)
}

export const blurComposerButton = async (Command: Command, name: string): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleBlur', name)
}

/**
Waits until the view has this text in its prompt. Lvce Editor sends the input
events of the prompt and the keys of the keybindings on different paths, so a
key such as Enter can arrive before the text typed just before it.
*/
const waitForPromptState = async (Command: Command, value: string): Promise<void> => {
  const uid = await getViewUid(Command)
  const deadline = Date.now() + 5000
  let prompt: unknown
  // The view renders only when the text changes what it shows, such as the /
  // menu, so the DOM cannot tell whether it got the last key. Each read of its
  // state is a round trip to the view, so the loop waits without a timer.
  // eslint-disable-next-line e2e/no-manual-retry -- the prompt state of the view is not observable in the DOM
  do {
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    const state = (await Command.execute('ComponentState.getState', uid)) as { readonly prompt: unknown }
    ;({ prompt } = state)
    if (prompt === value) {
      return
    }
  } while (Date.now() < deadline)
  throw new Error(`Expected the prompt of the view to be ${JSON.stringify(value)}, got ${JSON.stringify(prompt)}`)
}

/**
Types text into the prompt with the keyboard, one key at a time, like a user:
each character is pressed on the element that has the focus and then typed into
that element, and the view gets it before the next key. Unlike setPrompt, which
sets the prompt with a command, a key typed after the prompt lost the focus
finds no focused field and fails. typedBefore is the text that the prompt
already holds.
*/
export const typeKeys = async (Command: Command, KeyBoard: KeyBoard, Locator: Locator, text: string, typedBefore = ''): Promise<void> => {
  const focused = Locator(':focus')
  let typed = typedBefore
  for (const key of text) {
    await KeyBoard.press(key)
    typed += key
    try {
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- there is no command that types into the focused element
      await focused.type(typed)
    } catch (error) {
      throw new Error(`No element had the focus for the key ${JSON.stringify(key)} of ${JSON.stringify(text)}: ${String(error)}`)
    }
    await waitForPromptState(Command, typed)
  }
}

/**
Reports a blur of the prompt to the view, as when a click on a button of the
composer takes the focus from the prompt.
*/
export const blurPrompt = async (Command: Command): Promise<void> => {
  await Command.execute('Viewlet.executeViewletCommand', await getViewUid(Command), 'handleBlur', 'prompt')
}

/**
Reports the caret or selected text of the prompt field to the view, as its
keyup or mouseup event would, for example after the user moved the caret.
The field itself does not change.
*/
export const reportPromptSelection = async (Command: Command, value: string, start: number, end: number): Promise<void> => {
  await Command.execute(
    'Viewlet.executeViewletCommand',
    await getViewUid(Command),
    'handleViewCommand',
    'handlePromptSelectionChange',
    value,
    start,
    end,
  )
}

/**
Reports a scroll of the transcript to the view, as its scroll event would,
for example after the user scrolled up. The transcript itself does not move.
*/
export const reportTranscriptScroll = async (Command: Command, scrollTop: number, scrollHeight: number, clientHeight: number): Promise<void> => {
  await Command.execute(
    'Viewlet.executeViewletCommand',
    await getViewUid(Command),
    'handleViewCommand',
    'handleTranscriptScroll',
    scrollTop,
    scrollHeight,
    clientHeight,
  )
}

/**
Fires a scroll event on the transcript, so that the view reads where the
transcript is actually scrolled to.
*/
export const measureTranscriptScroll = async (Locator: Locator): Promise<void> => {
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- there is no command that scrolls the transcript
  await Locator('.ClaudeTranscript').dispatchEvent('scroll', {} as unknown as string)
}

/**
Paragraphs of an answer that is taller than the view, streamed in chunks of
paragraphsPerChunk paragraphs.
*/
export const longAnswerChunks = (count: number, paragraphsPerChunk = 1): readonly string[] =>
  Array.from({ length: Math.ceil(count / paragraphsPerChunk) }, (_, chunk) =>
    Array.from(
      { length: Math.min(paragraphsPerChunk, count - chunk * paragraphsPerChunk) },
      (_, index) => `Paragraph ${chunk * paragraphsPerChunk + index + 1} of the long answer.\n\n`,
    ).join(''),
  )

/**
Waits for each paragraph of a long answer from first to last, and runs check
after each one. Every paragraph must arrive within the two seconds that an
expectation waits, so a stream that stops fails. The stream may still be slow:
on the macOS runners, a timer of 50ms often fires after 100ms to 200ms, and a
batch of ten paragraphs then takes longer than one expectation waits.
*/
export const expectParagraphs = async (
  expect: Expect,
  output: ReturnType<Locator>,
  first: number,
  last: number,
  check: () => Promise<void> = async () => {},
): Promise<void> => {
  for (let paragraph = first; paragraph <= last; paragraph++) {
    await expect(output).toContainText(`Paragraph ${paragraph} of the long answer.`)
    await check()
  }
}

/**
The default width of the side bar, see resizeSideBar.
*/
export const defaultSideBarWidth = 240

// The layout of the test page: the activity bar is next to the side bar, which
// is right of the editor by default.
const activityBarWidth = 48
const windowWidth = 1280
const sideBarRight = 2

/**
Drags the sash of the side bar so that the side bar gets this width. Tests
that resize the side bar restore defaultSideBarWidth, because the tests share
one page.
*/
export const resizeSideBar = async (Command: Command, width: number): Promise<void> => {
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const position = await Command.execute('Layout.getSideBarPosition')
  const x = position === sideBarRight ? windowWidth - activityBarWidth - width : activityBarWidth + width
  await Command.execute('Layout.handleSashSideBarPointerDown')
  await Command.execute('Layout.handleSashPointerMove', x, 300)
  await Command.execute('Layout.handleSashPointerUp')
}

/**
The height of the Claude view on the test page, see setViewHeight.
*/
export const viewHeight = 677

/**
Makes the Claude view this many pixels high, like Lvce Editor sizes its views,
for example a view below other views of the side bar. Only the height changes.
Tests that change the height restore viewHeight, because the tests share one
page.
*/
export const setViewHeight = async (Command: Command, height: number): Promise<void> => {
  const uid = await getViewUid(Command)
  await Command.execute('Viewlet.applyCommands', [['Viewlet.setBounds', uid, null, null, null, height]])
}

/**
The lines of a saved session of the Claude CLI with this many turns, each
with a prompt and a reply of several paragraphs, in the transcript format of
claude 2.1.
*/
export const longSessionLines = (turns: number, paragraphs = 4): readonly unknown[] =>
  Array.from({ length: turns }, (_, index) => {
    const turn = index + 1
    const parentUuid = index === 0 ? null : `reply-${index}`
    return [
      {
        isSidechain: false,
        message: { content: `Question ${turn}`, role: 'user' },
        parentUuid,
        timestamp: '2026-12-01T10:00:00.000Z',
        type: 'user',
        uuid: `prompt-${turn}`,
      },
      {
        isSidechain: false,
        message: {
          content: [{ text: longAnswerChunks(paragraphs).join('') + `Answer ${turn}.`, type: 'text' }],
          id: `message-${turn}`,
          role: 'assistant',
        },
        parentUuid: `prompt-${turn}`,
        timestamp: '2026-12-01T10:00:01.000Z',
        type: 'assistant',
        uuid: `reply-${turn}`,
      },
    ]
  }).flat()

/**
Scrolls the transcript, like the user would with the mouse wheel or the
scroll bar; Number.MAX_SAFE_INTEGER scrolls to its last line. Its scroll event
then tells the view where the transcript is.
*/
export const scrollTranscript = async (Command: Command, scrollTop: number): Promise<void> => {
  const uid = await getViewUid(Command)
  await Command.execute('Viewlet.applyCommands', [['Viewlet.setProperty', uid, '.ClaudeTranscript', 'scrollTop', scrollTop]])
}

/**
Scrolls the output of the first tool call in the transcript, like the user
would with the mouse wheel over it. The browser stops at the end of the output.
*/
export const scrollToolResult = async (Command: Command, scrollTop: number): Promise<void> => {
  const uid = await getViewUid(Command)
  await Command.execute('Viewlet.applyCommands', [['Viewlet.setProperty', uid, '.ClaudeToolResult', 'scrollTop', scrollTop]])
}

/**
An answer in several messages, with this many paragraphs each. Each message
takes three events, so with a delayMs of a few hundred milliseconds, the
transcript can be scrolled while Claude waits between them, and each message
still arrives within the two seconds that an expectation waits.
*/
export const longAnswerMessages = (messages: number, paragraphs: number): readonly unknown[] =>
  Array.from({ length: messages }, (_, index) =>
    textEvents(
      Array.from({ length: paragraphs }, (_, paragraph) => `Paragraph ${paragraph + 1} of message ${index + 1}.`).join('\n\n'),
      `mock-message-${index + 1}`,
    ),
  ).flat()

/**
The output of a Bash call with this many lines, in a transcript with long text
before and after it, so that the transcript scrolls well beyond one screen.
*/
export const longToolOutputEvents = (lineCount: number): readonly unknown[] => [
  ...longAnswerMessages(1, 30),
  ...toolUseEvents('tool-1', 'Bash', { command: `seq ${lineCount}` }),
  toolResultEvent('tool-1', Array.from({ length: lineCount }, (_, index) => `line ${index + 1}`).join('\n')),
  ...textEvents(Array.from({ length: 30 }, (_, paragraph) => `Paragraph ${paragraph + 1} after the output.`).join('\n\n'), 'mock-message-2'),
  successResult('Done.'),
]

/**
Finds out whether the transcript is at its last line: reports a scroll up,
which shows the Jump to latest button before the command returns, then fires
a scroll event at the real position. Afterwards, the button is hidden only when
the transcript is at its last line.
*/
export const checkTranscriptAtBottom = async (Command: Command, Locator: Locator): Promise<void> => {
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await measureTranscriptScroll(Locator)
}

/**
A saved session of the Claude CLI with one prompt, one reply and the title
that the CLI generated, in the transcript format of claude 2.1.
*/
export const savedSession = (sessionId: string, title: string, ageMs: number, prompt = title, reply = `Done: ${title}`): MockSession => ({
  ageMs,
  lines: [
    {
      isSidechain: false,
      message: { content: prompt, role: 'user' },
      parentUuid: null,
      timestamp: '2026-12-01T10:00:00.000Z',
      type: 'user',
      uuid: 'p1',
    },
    {
      isSidechain: false,
      message: { content: [{ text: reply, type: 'text' }], id: `message-${sessionId}`, role: 'assistant' },
      parentUuid: 'p1',
      timestamp: '2026-12-01T10:00:01.000Z',
      type: 'assistant',
      uuid: 'a1',
    },
    { aiTitle: title, sessionId, type: 'ai-title' },
  ],
  sessionId,
})

/**
The scroll position that Go to Previous Prompt or Go to Next Prompt scrolled
the transcript to: the position of the turn of the focused prompt, which the
view read from the turn. -1 while it is not read yet.
*/
export const getPromptNavigationScrollTop = async (Command: Command): Promise<number> => {
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const state = (await Command.execute('ComponentState.getState', await getViewUid(Command))) as {
    readonly promptNavigation: { readonly scrollTop: number } | null
  }
  return state.promptNavigation?.scrollTop ?? -1
}

/**
Waits until the view has read the position of the focused prompt. The prompt
has the focus and is marked as the current one as soon as the view renders,
but the view reads its position from the focus event, which reaches the view
later, so the DOM cannot tell whether the view has read it.
*/
const waitForPromptNavigationScrollTop = async (Command: Command, turnIndex: number): Promise<number> => {
  const deadline = Date.now() + 5000
  // Each read of the state is a round trip to the view, so the loop waits
  // without a timer.
  // eslint-disable-next-line e2e/no-manual-retry -- the position that the view read is not observable in the DOM
  do {
    const scrollTop = await getPromptNavigationScrollTop(Command)
    if (scrollTop >= 0) {
      return scrollTop
    }
  } while (Date.now() < deadline)
  throw new Error(`Expected the view to read the position of turn ${turnIndex}`)
}

/**
Checks that Go to Previous Prompt or Go to Next Prompt focused the prompt of
the turn at this index and scrolled the transcript so that the turn starts at
its top: the scroll position of the transcript is the position of the turn in
the transcript. The view reads that position when the prompt gets the focus,
and then marks the prompt as the current one.
*/
export const expectTurnAtTop = async (Command: Command, expect: Expect, Locator: Locator, turnIndex: number): Promise<void> => {
  const prompt = Locator(`#ClaudePrompt-${turnIndex}`)
  const turn = Locator('.ClaudeEntry').nth(turnIndex)
  const transcript = Locator('.ClaudeTranscript')
  await expect(prompt).toBeFocused()
  await expect(prompt).toHaveAttribute('aria-current', 'true')
  const scrollTop = await waitForPromptNavigationScrollTop(Command, turnIndex)
  await expect(turn).toHaveJSProperty('offsetTop', scrollTop)
  await expect(transcript).toHaveJSProperty('scrollTop', scrollTop)
}
