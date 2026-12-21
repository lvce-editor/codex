// cspell:ignore ultracode autocompact

import type { ChildProcessWithoutNullStreams, SpawnOptionsWithoutStdio } from 'node:child_process'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export type RunStatus = 'completed' | 'failed' | 'running' | 'stopped'

/**
Why a run failed, so the view can show a specific, actionable message.
Empty when the run did not fail.
*/
export type ErrorKind = '' | 'billing' | 'exitCode' | 'malformedOutput' | 'notInstalled' | 'notLoggedIn' | 'overloaded' | 'unknown' | 'usageLimit'

export type RateLimitStatus = 'allowed' | 'allowed_warning' | 'rejected'

/**
Subset of `rate_limit_event.rate_limit_info` from the Claude Code
stream-json output (SDKRateLimitInfo in @anthropic-ai/claude-agent-sdk).
*/
export interface RateLimitInfo {
  readonly rateLimitType: string
  /**
  Unix time in seconds, or 0 when unknown.
  */
  readonly resetsAt: number
  readonly status: RateLimitStatus
  /**
  Share of the limit used, from 0 to 100, or -1 when unknown.
  */
  readonly utilization: number
}

export type ToolStatus = 'cancelled' | 'done' | 'error' | 'running'

/**
Why a tool result failed, when the result says so. A failed result without a
known reason only has the status error.
*/
export type ToolFailure = { readonly kind: 'denied' } | { readonly exitCode: number; readonly kind: 'exitCode' }

export interface TextBlock {
  /**
  The id of the Agent tool call whose subagent wrote the text, from
  `parent_tool_use_id`. Missing for text of the main agent.
  */
  readonly parentToolUseId?: string
  readonly text: string
  readonly type: 'text'
}

/**
Where the changed text of an Edit lies in its file: the line of its first
changed line, counted from 1, and the text of the unchanged line above it, when
there is one. Missing for other tools and when the CLI reports no single hunk.
*/
export interface EditPosition {
  readonly contextText?: string
  readonly lineNumber: number
}

export interface ToolBlock {
  /**
  How long the subagent of an Agent tool call worked, in milliseconds. Missing
  for other tools and while the subagent works.
  */
  readonly durationMs?: number
  /**
  Where the changed text of an Edit lies in its file, from the structuredPatch
  of its result. Missing for other tools and for results without one.
  */
  readonly editPosition?: EditPosition
  /**
  Why the result failed, such as a permission denial or a Bash exit code. Missing
  for successful tools and for failures without a known reason.
  */
  readonly failure?: ToolFailure
  readonly id: string
  // The tool input as JSON text, possibly incomplete while it streams.
  readonly input: string
  readonly name: string
  /**
  The id of the Agent tool call whose subagent called the tool, from
  `parent_tool_use_id`. Missing for tool calls of the main agent.
  */
  readonly parentToolUseId?: string
  readonly result: string
  readonly status: ToolStatus
  readonly type: 'tool'
}

/**
Extended thinking of the model, shown as a collapsed row above the answer.
Redacted thinking has no text: the API only returns encrypted data for it.
*/
export interface ThinkingBlock {
  /**
  How long the thinking took, in milliseconds, from its start to its stop.
  Missing while it streams and for thinking of a complete message.
  */
  readonly durationMs?: number
  /**
  The id of the Agent tool call whose subagent thought, from
  `parent_tool_use_id`. Missing for thinking of the main agent.
  */
  readonly parentToolUseId?: string
  readonly redacted: boolean
  /**
  When the thinking started, in milliseconds, on the clock of the node process.
  */
  readonly startedAt: number
  /**
  True from the start of the block until its content_block_stop.
  */
  readonly streaming: boolean
  readonly text: string
  readonly type: 'thinking'
}

/**
Where the CLI compacted the conversation, from its `compact_boundary` system
event: after /compact or when the context window filled up. The transcript
shows it as a "Compacted" separator, whose summary expands on click.
*/
export interface CompactBlock {
  // Compaction always summarizes the conversation of the main agent.
  readonly parentToolUseId?: undefined
  /**
  How many tokens the conversation had before it was compacted, or 0 when the
  CLI did not report it.
  */
  readonly preTokens: number
  /**
  The summary that replaced the earlier conversation, from the user message
  with `isCompactSummary`, or an empty string when there is none.
  */
  readonly summary: string
  // What started the compaction: `manual`, `auto` or an empty string.
  readonly trigger: string
  readonly type: 'compact'
}

export type OutputBlock = TextBlock | ToolBlock | ThinkingBlock | CompactBlock

/**
How long the prompt cache of the conversation stays warm. Anthropic keeps a
cached prompt for its lifetime after the latest request that read or wrote it.
*/
export interface PromptCacheInfo {
  /**
  Milliseconds between that request and the snapshot. An age instead of a
  time keeps it correct when the node process runs on a remote machine with a
  different clock.
  */
  readonly ageMs: number
  /**
  The cache lifetime in seconds, 300 or 3600, or 0 when the CLI did not report
  it.
  */
  readonly ttlSeconds: number
}

/**
How much of the context window the conversation uses, like the context usage
indicator of the Claude Code VS Code extension.
*/
export interface ContextUsageInfo {
  /**
  The context window of the model in tokens, as the result of a turn reports
  it, or 0 while it is unknown.
  */
  readonly contextWindow: number
  /**
  The maximum output tokens of the model, as the result of a turn reports it,
  or 0 while it is unknown.
  */
  readonly maxOutputTokens: number
  /**
  The tokens of the latest request of the main agent: its input, cache and
  output tokens. 0 after the conversation was compacted, or -1 while no
  request of the run reported them.
  */
  readonly usedTokens: number
}

/**
An option of a question of the AskUserQuestion tool.
*/
export interface QuestionOption {
  readonly description: string
  readonly label: string
}

/**
A question of the AskUserQuestion tool. The user picks one option, or several
when multiSelect is set, or types another answer.
*/
export interface Question {
  // A short label of the question, such as "Color".
  readonly header: string
  readonly multiSelect: boolean
  readonly options: readonly QuestionOption[]
  readonly question: string
}

/**
Questions of the AskUserQuestion tool that wait for the answers of the user.
The Claude CLI asks for them with a can_use_tool control request.
*/
export interface PendingQuestion {
  readonly questions: readonly Question[]
  // The id of the control request, which the answer refers to.
  readonly requestId: string
  readonly toolUseId: string
}

/**
The answer of each question, by its text. Several chosen options are joined
with ", ", like the Claude Code VS Code extension does.
*/
export type QuestionAnswers = Readonly<Record<string, string>>

/**
The plan of the ExitPlanMode tool that waits for the approval of the user.
The Claude CLI asks for it with a can_use_tool control request.
*/
export interface PendingPlan {
  // The plan as Markdown, or an empty string when the CLI did not send it.
  readonly plan: string
  // Where the CLI saved the plan, or an empty string.
  readonly planFilePath: string
  // The id of the control request, which the decision refers to.
  readonly requestId: string
  readonly toolUseId: string
}

/**
What the user decided about a plan: approve it and continue in a permission
mode, keep planning, or tell Claude what to do instead.
*/
export type PlanDecision =
  | { readonly feedback: string; readonly kind: 'feedback' }
  | { readonly kind: 'accept'; readonly permissionMode: string }
  | { readonly kind: 'keepPlanning' }

/**
A rule of a permission suggestion, such as `{ toolName: 'Bash', ruleContent:
'npm init *' }` for `Bash(npm init *)`. The rule content is empty for a rule
that allows every call of the tool.
*/
export interface PermissionRule {
  readonly ruleContent: string
  readonly toolName: string
}

/**
A permission update that the Claude CLI suggests with a can_use_tool request,
such as adding the allow rule `Bash(npm init *)` to the local settings of the
project. "Yes, and don't ask again" sends the suggestions back.
*/
export interface PermissionSuggestion {
  // Where the CLI saves the update: localSettings, projectSettings,
  // userSettings or session.
  readonly destination: string
  // The rules of an addRules update, or an empty array.
  readonly rules: readonly PermissionRule[]
  // The kind of update, such as addRules.
  readonly type: string
}

/**
A tool call that needs the permission of the user before it runs, such as Edit
or Bash in manual mode. The Claude CLI asks for it with a can_use_tool control
request.
*/
export interface PendingPermission {
  // What the tool call does, as the CLI describes it, such as the description
  // of a Bash command or the URL of WebFetch, or an empty string.
  readonly description: string
  // The file that the tool changes, or an empty string.
  readonly filePath: string
  // The tool input, such as file_path, old_string and new_string of Edit.
  readonly input: JsonRecord
  // The id of the control request, which the decision refers to.
  readonly requestId: string
  // The permission updates that the CLI suggests, or an empty array.
  readonly suggestions: readonly PermissionSuggestion[]
  readonly toolName: string
  readonly toolUseId: string
}

/**
What the user decided about a tool call that needs a permission: allow it,
allow it and all later edits of the session, allow it and save the suggested
rules so that the CLI does not ask again, or deny it.
*/
export type PermissionDecision = 'allow' | 'allowAll' | 'allowAlways' | 'deny'

export interface RunSnapshot {
  /**
  Ids of the Agent tool calls whose subagent works in the background, while
  the run is running. Empty once the run has finished, so that the agents pill
  cannot outlive a run that ended without a task notification.
  */
  readonly backgroundAgentIds: readonly string[]
  readonly blocks: readonly OutputBlock[]
  /**
  The context usage of the conversation, or null while the run reported none.
  */
  readonly contextUsage: ContextUsageInfo | null
  readonly error: string
  readonly errorDetail: string
  readonly errorKind: ErrorKind
  /**
  Whether the CLI answers in fast mode, as its init event reports it: "on",
  "off", "cooldown" while it is paused after a rate limit, or an empty string
  while it is unknown. It is "off" when fast mode was chosen for a model that
  has none.
  */
  readonly fastModeState: string
  readonly id: string
  /**
  The uuid of the latest assistant message of the run, or an empty string.
  A fork resumes the session up to this message.
  */
  readonly messageId: string
  /**
  The model that the CLI answers with, as its init event reports it, such as
  `claude-opus-5-5`, or an empty string while it is unknown.
  */
  readonly model: string
  readonly output: string
  /**
  Questions of the AskUserQuestion tool that Claude waits for, or null.
  */
  /**
  The tool call that Claude waits for the permission of, or null.
  */
  readonly permission: PendingPermission | null
  /**
  The plan of the ExitPlanMode tool that Claude waits for the approval of, or
  null.
  */
  readonly plan: PendingPlan | null
  readonly promptCache: PromptCacheInfo | null
  /**
  The uuid of the prompt message in the session. Rewinding code to it
  restores the files to their state before the prompt.
  */
  readonly promptId: string
  readonly question: PendingQuestion | null
  readonly rateLimit: RateLimitInfo | null
  readonly sessionId: string
  readonly status: RunStatus
  readonly version: number
}

/**
Result of `claude auth status --json`.
*/
export interface AccountStatus {
  readonly authMethod: string
  // The email address of a claude.ai login, or an empty string.
  readonly email: string
  readonly error: string
  readonly installed: boolean
  readonly loggedIn: boolean
  // The organization of a claude.ai login, or an empty string.
  readonly organization: string
  readonly subscriptionType: string
}

/**
A plan usage limit from the /usage command of the Claude CLI, such as
"Current session: 31% used · 3h 36m of 5h · resets Dec 18, 5:50pm (UTC)".
*/
export interface UsageLimit {
  // Other details, such as "3h 36m of 5h", or an empty string.
  readonly detail: string
  // The name the CLI shows, such as "Current week (all models)".
  readonly name: string
  // Share of the limit used, from 0 to 100.
  readonly percent: number
  // When the limit resets, as the CLI shows it, such as "Dec 18, 5:50pm (UTC)".
  readonly resetsAt: string
}

/**
A suggestion of the /usage command with the share of the usage it is about,
such as "63%  Start fresh when you switch tasks · run /clear".
*/
export interface UsageTip {
  readonly detail: string
  readonly percent: number
  readonly title: string
}

/**
A period of the "What's contributing to your usage?" part of /usage, such as
"Last 24h · 13000 requests · 199 sessions".
*/
export interface UsagePeriod {
  // Such as "13000 requests · 199 sessions".
  readonly detail: string
  // Other lines of the period, such as "Top skills: /review 4%".
  readonly extra: readonly string[]
  // Such as "Last 24h".
  readonly label: string
  readonly tips: readonly UsageTip[]
}

/**
The plan usage that the /usage command of the Claude CLI reports.
*/
export interface UsageReport {
  // Why the usage could not be read, or an empty string.
  readonly error: string
  readonly limits: readonly UsageLimit[]
  // How the contributions were estimated, such as "Approximate · sessions on
  // this machine only · shares overlap".
  readonly note: string
  readonly periods: readonly UsagePeriod[]
  // The first line, such as which subscription powers Claude Code.
  readonly summary: string
  // The complete output of the command.
  readonly text: string
}

/**
A command of the Claude CLI for the / menu, such as /compact, a skill or a
custom command, from the commands that the CLI reports when it starts.
*/
export interface CliCommand {
  // Other names that run the command, such as "cost" for /usage.
  readonly aliases: readonly string[]
  // How to pass arguments, such as "<model>", or an empty string.
  readonly argumentHint: string
  readonly description: string
  // The name without the slash, such as "compact" or "plugin:command".
  readonly name: string
  // Where the command comes from as the CLI shows it, such as "user" or
  // "claude.ai sync", or an empty string for commands of the CLI itself.
  readonly source: string
}

/**
A model of the initialize control response of the Claude CLI, such as the
Opus model with its display name "Opus 5.5".
*/
export interface CliModel {
  // What the model is good at, such as "For complex work and everyday tasks".
  readonly description: string
  // The name that the CLI shows for the model, such as "Opus 5.5".
  readonly displayName: string
  // The model id that the CLI resolves the choice to, such as "claude-opus-5-5".
  readonly resolvedModel: string
  // The model choice, such as "opus", or "default" for the CLI default model.
  readonly value: string
}

export interface CommandList {
  readonly commands: readonly CliCommand[]
  // Why the commands could not be read, or an empty string.
  readonly error: string
  // The models that the CLI can run, or an empty list when it did not report any.
  readonly models: readonly CliModel[]
  // The output style that the CLI uses by default, such as "default", or an empty string.
  readonly outputStyle: string
  // The output styles that the CLI can use, such as "Explanatory", or an empty list when it did not report any.
  readonly outputStyles: readonly string[]
}

export interface CommandOptions {
  // The workspace folder, whose project skills and commands are listed.
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

/**
A hook of the settings of the Claude CLI, as its get_hooks_listing control
response lists it, such as a command that runs before each Bash tool call.
*/
export interface HookEntry {
  // The event that runs the hook, such as "PreToolUse".
  readonly event: string
  // The tools or sources that the hook applies to, such as "Bash", or an empty
  // string for all of them.
  readonly matcher: string
  // Where the hook is configured, such as "Project settings
  // (.claude/settings.json)".
  readonly source: string
  // What the hook runs, such as its command, prompt or URL.
  readonly text: string
  // The kind of hook, such as "command", "prompt" or "http".
  readonly type: string
}

// An event of the Claude CLI that has hooks, such as PreToolUse.
export interface HookEvent {
  readonly name: string
  // What the event is, such as "Before tool execution".
  readonly summary: string
}

export interface HooksListing {
  // Why the hooks could not be read, or an empty string.
  readonly error: string
  readonly events: readonly HookEvent[]
  readonly hooks: readonly HookEntry[]
}

// A tool of an MCP server, as the mcp_status control response lists it.
export interface McpTool {
  // What the tool does, or an empty string.
  readonly description: string
  readonly name: string
}

/**
An MCP server of the Claude CLI, as its mcp_status control response lists it,
such as a GitHub server that connected and has tools.
*/
export interface McpServer {
  // Why the server failed, or an empty string.
  readonly error: string
  readonly name: string
  // Where the server is configured, such as "user" or "project", or an empty
  // string.
  readonly scope: string
  // The status of the connection, such as "connected", "failed",
  // "needs-auth", "pending" or "disabled".
  readonly status: string
  // The tools of the server, which the CLI lists once it connected.
  readonly tools: readonly McpTool[]
  // The version that the server reports, or an empty string.
  readonly version: string
}

export interface McpServerListing {
  // Why the MCP servers could not be listed, or an empty string.
  readonly error: string
  readonly servers: readonly McpServer[]
}

export interface McpStatusOptions {
  // The workspace folder, whose project settings can configure MCP servers.
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

/**
A category of the context window, as the get_context_usage control response
lists it, such as the system prompt, the tools or the messages of the chat.
*/
export interface ContextUsageCategory {
  // Such as "system_prompt", "skills", "messages", "free_space" or
  // "autocompact_buffer".
  readonly id: string
  // Such as "used", "free", "buffer" or "deferred". Deferred tools are not in
  // the context window until Claude loads them.
  readonly kind: string
  // Such as "System prompt".
  readonly name: string
  readonly tokens: number
}

/**
How much of the context window of a session is used, from the
get_context_usage control response of the Claude CLI.
*/
export interface ContextUsage {
  readonly categories: readonly ContextUsageCategory[]
  // Why the context usage could not be read, or an empty string.
  readonly error: string
  // The size of the context window.
  readonly maxTokens: number
  // The model whose context window it is, such as "claude-opus-5-5".
  readonly model: string
  // The used part of the context window, from 0 to 100.
  readonly percentage: number
  // The tokens in the context window.
  readonly totalTokens: number
}

export interface ContextUsageOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
  // The model alias of the chat, such as "opus", whose context window is used.
  readonly model?: string
  // The session whose messages are counted. Without it, only the context that
  // every session starts with is counted.
  readonly sessionId?: string
}

// A plugin that the Claude CLI has installed, from `claude plugin list --json`.
export interface PluginEntry {
  readonly displayName: string
  readonly enabled: boolean
  readonly id: string
  readonly scope: string
  readonly summary: string
}

export interface PluginListing {
  // Why the plugins could not be listed, or an empty string.
  readonly error: string
  readonly plugins: readonly PluginEntry[]
}

export interface HooksOptions {
  // The workspace folder, whose project settings can configure hooks.
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

export interface UsageOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

export interface StatusOptions {
  // The workspace folder, whose project MCP servers are started.
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

export interface McpServerStatus {
  readonly name: string
  // Such as "connected", "pending", "failed", "needs-auth" or "disabled".
  readonly status: string
}

export interface StatusModel {
  // The model that the CLI uses for the choice, such as `claude-opus-5-5`.
  readonly resolvedModel: string
  // The model choice of the CLI, such as "default" or "opus".
  readonly value: string
}

/**
What the Status panel of the /status command shows about the Claude CLI,
from its initialize and mcp_status control responses.
*/
export interface StatusReport {
  // Why the status could not be read, or an empty string.
  readonly error: string
  readonly mcpServers: readonly McpServerStatus[]
  readonly models: readonly StatusModel[]
  // The version of the Claude CLI, such as "2.1.353", or an empty string.
  readonly version: string
}

export interface StartRunOptions {
  readonly cwd?: string
  // An effort level of the Claude CLI, or absent for its default effort.
  readonly effort?: string
  /**
  Environment variables of the Claude CLI, from the claude.environmentVariables
  setting.
  */
  readonly environmentVariables?: Readonly<Record<string, string>>
  /**
  Turns on fast mode, the `fastMode` setting of the Claude CLI, for the run.
  */
  readonly fastMode?: boolean
  /**
  Continue in a new session instead of adding to the resumed one.
  */
  readonly forkSession?: boolean
  // A model alias of the Claude CLI, or absent for its default model.
  readonly model?: string
  /**
  Do not save the session, like `--no-session-persistence`, such as for a side
  question of /btw that does not continue.
  */
  readonly noSessionPersistence?: boolean
  /**
  The output style of the Claude CLI for the run, such as "Explanatory". The
  CLI uses its own style when there is none.
  */
  readonly outputStyle?: string
  readonly permissionMode?: string
  readonly prompt: string
  /**
  Resume the session only up to this assistant message.
  */
  readonly resumeSessionAt?: string
  readonly sessionId?: string
  /**
  False turns off extended thinking for the run, with `--thinking disabled`.
  Otherwise the Claude CLI uses its default thinking.
  */
  readonly thinking?: boolean
  /**
  Turns on Ultracode, the `ultracode` setting of the Claude CLI, for the run.
  */
  readonly ultracode?: boolean
}

export interface RewindFilesOptions {
  readonly cwd?: string
  /**
  Environment variables of the Claude CLI, from the claude.environmentVariables
  setting.
  */
  readonly environmentVariables?: Readonly<Record<string, string>>
  /**
  The prompt to restore the files to the state before.
  */
  readonly promptId: string
  readonly sessionId: string
}

export interface ConfigureOptions {
  readonly executable?: string
}

export interface ListFilesOptions {
  /**
  Leave out files that .gitignore lists, from the claude.respectGitIgnore
  setting. Defaults to true.
  */
  readonly respectGitIgnore?: boolean
}

/**
A saved session of the Claude CLI in the workspace folder, from
~/.claude/projects, such as a chat started with `claude` in a terminal.
*/
export interface SessionSummary {
  /**
  Milliseconds since the session was last changed. An age instead of a time
  keeps it correct when the node process runs on a remote machine with a
  different clock.
  */
  readonly ageMs: number
  readonly sessionId: string
  // The name or AI title of the session, or its first prompt.
  readonly title: string
}

/**
A prompt of a saved session with Claude's reply, in the format of a finished
run.
*/
export interface SessionEntry {
  readonly blocks: readonly OutputBlock[]
  // When the prompt was sent, in milliseconds, or 0 when unknown.
  readonly createdAt: number
  readonly error: string
  readonly errorDetail: string
  readonly errorKind: ErrorKind
  readonly id: string
  readonly messageId: string
  readonly output: string
  readonly prompt: string
  readonly promptId: string
  readonly rateLimit: null
  readonly sessionId: string
  readonly status: RunStatus
}

export interface SessionOptions {
  /**
  Environment variables of the Claude CLI, from the claude.environmentVariables
  setting. CLAUDE_CONFIG_DIR changes where the CLI saves sessions.
  */
  readonly environmentVariables?: Readonly<Record<string, string>>
}

/**
A saved session for tests, with the lines of its transcript file.
*/
export interface MockSession {
  // Milliseconds since the session was last changed. Defaults to 0.
  readonly ageMs?: number
  // Transcript lines; strings are written as raw lines.
  readonly lines: readonly unknown[]
  readonly sessionId: string
}

/**
How `claude auth login` signs in: with a Claude subscription, or with an
Anthropic Console account that pays for API usage.
*/
export type LoginMethod = 'console' | 'subscription'

export interface LoginOptions {
  /**
  Where the terminal of `claude auth login` starts, the workspace folder.
  */
  readonly cwd: string
  readonly method: LoginMethod
}

export interface LoginResult {
  /**
  Why the login failed, or an empty string.
  */
  readonly error: string
  /**
  Whether the login already ended. Otherwise it runs in an integrated terminal,
  which does not report when it exits, so the account is read until it is
  logged in.
  */
  readonly finished: boolean
}

export interface LogoutResult {
  /**
  Why `claude auth logout` failed, or an empty string.
  */
  readonly error: string
}

/**
How the mock `claude auth login` ends. Without an exitCode it succeeds and the
mock account is logged in from then on.
*/
export interface MockLogin {
  readonly delayMs?: number
  readonly exitCode?: number
  readonly stderr?: string
}

export interface MockAccount {
  readonly authMethod?: string
  readonly email?: string
  readonly loggedIn?: boolean
  readonly orgName?: string
  readonly subscriptionType?: string | null
}

/**
How the mock CLI answers prompts that contain a text, instead of the defaults
of MockClaudeData. The CLI process stays alive between prompts, so a turn can
also make the process exit, see exitCode, while other prompts succeed.
*/
export interface MockTurn {
  readonly chunks?: readonly string[]
  readonly delayMs?: number
  readonly events?: readonly unknown[]
  readonly exitCode?: number
  readonly hang?: boolean
  readonly isError?: boolean
  /**
  The turn is used for prompts that contain this text.
  */
  readonly prompt: string
  readonly resultText?: string
  readonly stderr?: string
}

export interface MockClaudeData {
  /**
  Reported by `claude auth status --json`. Defaults to a Pro login.
  */
  readonly account?: MockAccount
  /**
  The title that the CLI generates for the sessions that the mock CLI runs, see
  the ai-title lines of saved sessions. Without it, the sessions have no title.
  */
  readonly aiTitle?: string
  readonly chunks?: readonly string[]
  /**
  The commands of the CLI, as its initialize control response lists them,
  such as `{ name: 'compact', description: '…', argumentHint: '', source: 'user' }`.
  Without them, the response has no commands.
  */
  readonly commands?: readonly unknown[]
  /**
  Why the CLI cannot list its commands, written as an error control response.
  */
  readonly commandsError?: string
  /**
  The get_context_usage control response of the mock CLI, such as
  `{ categories: [{ id: 'messages', name: 'Messages', tokens: 4000, kind: 'used' }], totalTokens: 36_100, maxTokens: 400_000, percentage: 9, model: 'claude-opus-5-5' }`.
  Without it, the CLI reports an empty context window.
  */
  readonly contextUsage?: unknown
  /**
  Why the CLI cannot report its context usage, written as an error control
  response.
  */
  readonly contextUsageError?: string
  /**
  The model that the init event reports when no model is chosen, such as
  `claude-opus-5-5`. A chosen model alias reports its mock model, see
  getMockModelId. Without either, the init event reports no model.
  */
  readonly defaultModel?: string
  readonly delayMs?: number
  /**
  Stream-json events written after the init event, instead of the default
  text stream and result. Strings are written as raw lines. After a
  control_request event, such as can_use_tool, the mock CLI waits for its
  control response and writes the tool result that the CLI would write. A
  { type: 'mock_pause', delay_ms } event writes nothing and delays the next
  event, for example to show tool input that is still streaming.
  */
  readonly events?: readonly unknown[]
  readonly exitCode?: number
  /**
  Runs whose prompt contains this text exit with an error, see stderr. The
  other runs succeed, so that a queued prompt can run after a failure.
  */
  readonly failingPrompt?: string
  /**
  Whether the model of the mock CLI has no fast mode. With fast mode chosen in
  the settings, its init event reports fast_mode_state "off" instead of "on".
  */
  readonly fastModeUnsupported?: boolean
  /**
  Workspace files offered by the Attach file and Mention file pickers.
  */
  readonly files?: readonly string[]
  /**
  Why the mock CLI cannot generate a session title, written as an error
  control response.
  */
  readonly generatedTitleError?: string
  /**
  The titles that the mock CLI gives to generate_session_title requests, in
  order: the first request gets the first title. A later request without a
  title gets none, like the CLI when it has no title for a chat.
  */
  readonly generatedTitles?: readonly string[]
  readonly hang?: boolean
  /**
  The get_hooks_listing control response of the CLI, such as
  `{ events: [{ name: 'PreToolUse', summary: '…' }], hooks: [{ event: 'PreToolUse', matcher: 'Bash', displayText: 'npm test' }] }`.
  Without it, the CLI lists no hooks.
  */
  readonly hooks?: unknown
  /**
  Why the CLI cannot list its hooks, written as an error control response.
  */
  readonly hooksError?: string
  readonly isError?: boolean
  /**
  How `claude auth login` ends, see MockLogin. Defaults to a successful login.
  */
  readonly login?: MockLogin
  /**
  How `claude auth logout` ends, see MockLogin. Without an exitCode it succeeds
  and the mock account is logged out from then on.
  */
  readonly logout?: MockLogin
  /**
  The MCP servers of the mcp_status control response of the CLI, such as
  `[{ name: 'github', status: 'connected', tools: [{ name: 'create_issue' }] }]`.
  Without them, the CLI lists no MCP servers.
  */
  readonly mcpServers?: unknown
  /**
  Why the CLI cannot list its MCP servers, written as an error control
  response.
  */
  readonly mcpStatusError?: string
  /**
  The models of the initialize control response of the mock CLI, such as
  `{ value: 'opus', displayName: 'Opus 5.5', description: '…', resolvedModel: 'claude-opus-5-5' }`.
  Without them, the response has no models.
  */
  readonly models?: readonly unknown[]
  /**
  Behave as if the claude executable does not exist.
  */
  readonly notInstalled?: boolean
  /**
  The output style of the initialize control response of the mock CLI, such as
  "default". Without it, the response has no output style.
  */
  readonly outputStyle?: string
  /**
  The output styles of the initialize control response of the mock CLI, such as
  `["default", "Explanatory"]`. Without them, the response has none.
  */
  readonly outputStyles?: readonly string[]
  // The installed plugins that `claude plugin list --json` prints.
  readonly plugins?: readonly PluginEntry[]
  // Why `claude plugin list` fails, written to stderr with exit code 1.
  readonly pluginsError?: string
  /**
  Stream-json events of the nth prompt of a CLI process, instead of events. The
  prompts after the list use events. A retry of a failed prompt is the next
  prompt of its process, so the list can fail first and then succeed.
  */
  readonly promptEvents?: readonly (readonly unknown[])[]
  readonly resultText?: string
  /**
  Why rewinding code fails, like `No file checkpoint found for this message.`
  */
  readonly rewindError?: string
  readonly sessionId?: string
  /**
  Saved sessions of the Claude CLI in the workspace folder.
  */
  readonly sessions?: readonly MockSession[]
  readonly stderr?: string
  /**
  Writes this many characters of stderr instead of stderr, so a long stderr
  does not have to fit into the arguments of the mock CLI.
  */
  readonly stderrCharacters?: number
  /**
  Prompts that the mock CLI answers differently, the first matching turn wins.
  Like the Claude CLI, the mock CLI keeps running between prompts: it exits
  only when stdin ends, a turn has an exitCode or a turn ends without a result.
  */
  readonly turns?: readonly MockTurn[]
  /**
  Why the /usage command fails, written as an error result.
  */
  readonly usageError?: string
  /**
  The output of the /usage command. Defaults to mockUsageText.
  */
  readonly usageText?: string
  /**
  The version of the initialize control response, such as "2.1.353".
  */
  readonly version?: string
}

export type SpawnProcess = (
  command: string,
  arguments_: readonly string[],
  // eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types
  options: Readonly<
    SpawnOptionsWithoutStdio & {
      readonly stdio: readonly ['pipe', 'pipe', 'pipe']
    }
  >,
) => ChildProcessWithoutNullStreams

export interface ExecutableResolution {
  /**
  The command passed to spawn.
  */
  readonly command: string
  /**
  A directory outside the inherited PATH that must be searched first so the
  CLI's own launcher (for example `#!/usr/bin/env node`) can be found.
  */
  readonly directory: string | undefined
}

export interface ClaudeRunnerOptions {
  readonly executable?: string
  /**
  Milliseconds until a CLI process whose interrupted turn does not end is
  stopped.
  */
  readonly interruptTimeout?: number
  readonly resolveExecutable?: (executable: string) => ExecutableResolution
  readonly spawn?: SpawnProcess
}
