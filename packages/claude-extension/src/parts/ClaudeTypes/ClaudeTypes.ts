// cspell:ignore ultracode

export type RunStatus = 'completed' | 'failed' | 'running' | 'stopped'

export type ErrorKind = '' | 'billing' | 'exitCode' | 'malformedOutput' | 'notInstalled' | 'notLoggedIn' | 'overloaded' | 'unknown' | 'usageLimit'

export type RateLimitStatus = 'allowed' | 'allowed_warning' | 'rejected'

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

/**
A tool that was still running when its run ended is cancelled. The node process
never sets this status; the view derives it.
*/
export type ToolStatus = 'cancelled' | 'done' | 'error' | 'running'

/**
Why a tool result failed, when the result says so, see the node package.
*/
export type ToolFailure = { readonly kind: 'denied' } | { readonly exitCode: number; readonly kind: 'exitCode' }

export interface TextBlock {
  /**
  The id of the Agent tool call whose subagent wrote the text. Missing for text
  of the main agent and from a node process older than subagent grouping.
  */
  readonly parentToolUseId?: string
  readonly text: string
  readonly type: 'text'
}

/**
Where the changed text of an Edit lies in its file: the line of its first
changed line, counted from 1, and the text of the unchanged line above it, when
there is one. See the node package.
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
  Why the result failed, such as a permission denial or a Bash exit code.
  */
  readonly failure?: ToolFailure
  readonly id: string
  readonly input: string
  readonly name: string
  /**
  The id of the Agent tool call whose subagent called the tool. Missing for
  tool calls of the main agent.
  */
  readonly parentToolUseId?: string
  /**
  The title and file of the plan of an ExitPlanMode call, which its "Claude's
  plan" row shows. Set only on the blocks that are rendered; see withPlanRows.
  */
  readonly planRow?: PlanRow
  readonly result: string
  readonly status: ToolStatus
  readonly type: 'tool'
}

/**
What the "Claude's plan" row of an ExitPlanMode tool call shows: the title of
the plan and the plan file that a click opens. Either can be empty.
*/
export interface PlanRow {
  readonly path: string
  readonly title: string
}

/**
Extended thinking of the model, shown as a collapsed row above the answer; see
the node package. Redacted thinking has no text.
*/
export interface ThinkingBlock {
  /**
  How long the thinking took, in milliseconds. Missing while it streams.
  */
  readonly durationMs?: number
  readonly parentToolUseId?: string
  readonly redacted: boolean
  readonly startedAt: number
  readonly streaming: boolean
  readonly text: string
  readonly type: 'thinking'
}

/**
Where the CLI compacted the conversation, shown as a "Compacted" separator;
see the node package.
*/
export interface CompactBlock {
  readonly parentToolUseId?: undefined
  // Tokens before the compaction, or 0 when unknown.
  readonly preTokens: number
  // The summary of the earlier conversation, or an empty string.
  readonly summary: string
  // `manual`, `auto` or an empty string.
  readonly trigger: string
  readonly type: 'compact'
}

export type OutputBlock = TextBlock | ToolBlock | ThinkingBlock | CompactBlock

/**
How long the prompt cache of the conversation stays warm, see the node
package.
*/
export interface PromptCacheInfo {
  /**
  Milliseconds since the latest request that read or wrote the cache.
  */
  readonly ageMs: number
  /**
  The cache lifetime in seconds, or 0 when unknown.
  */
  readonly ttlSeconds: number
}

/**
How much of the context window the conversation uses, see the node package.
*/
export interface ContextUsageInfo {
  /**
  The context window of the model in tokens, or 0 while it is unknown.
  */
  readonly contextWindow: number
  /**
  The maximum output tokens of the model, or 0 while it is unknown.
  */
  readonly maxOutputTokens: number
  /**
  The tokens of the latest request of the main agent, 0 after a compaction, or
  -1 while no request of the run reported them.
  */
  readonly usedTokens: number
}

// A question of the AskUserQuestion tool; see the node package.
export interface QuestionOption {
  readonly description: string
  readonly label: string
}

export interface Question {
  readonly header: string
  readonly multiSelect: boolean
  readonly options: readonly QuestionOption[]
  readonly question: string
}

/**
Questions of the AskUserQuestion tool that Claude waits for.
*/
export interface PendingQuestion {
  readonly questions: readonly Question[]
  readonly requestId: string
  readonly toolUseId: string
}

/**
The answer of each question, by its text.
*/
export type QuestionAnswers = Readonly<Record<string, string>>

/**
The plan of the ExitPlanMode tool that Claude waits for the approval of; see
the node package.
*/
export interface PendingPlan {
  readonly plan: string
  readonly planFilePath: string
  readonly requestId: string
  readonly toolUseId: string
}

/**
What the user decided about a plan: approve it and continue in a permission
mode of the Claude CLI, keep planning, or tell Claude what to do instead.
*/
/**
A rule of a permission suggestion, such as `npm init *` of Bash; see the node
package.
*/
export interface PermissionRule {
  readonly ruleContent: string
  readonly toolName: string
}

/**
A permission update that the Claude CLI suggests, such as an allow rule for the
local settings of the project; see the node package.
*/
export interface PermissionSuggestion {
  readonly destination: string
  readonly rules: readonly PermissionRule[]
  readonly type: string
}

/**
A tool call that needs the permission of the user before it runs, such as an
Edit or a Bash command in manual mode; see the node package.
*/
export interface PendingPermission {
  // What the tool call does, such as the description of a Bash command or the
  // URL of WebFetch, or an empty string.
  readonly description: string
  // The file that the tool changes, or an empty string.
  readonly filePath: string
  // The tool input, such as file_path, old_string and new_string of Edit.
  readonly input: Readonly<Record<string, unknown>>
  // The id of the control request, which the decision refers to.
  readonly requestId: string
  // The permission updates that the CLI suggests, or an empty array.
  readonly suggestions: readonly PermissionSuggestion[]
  readonly toolName: string
  readonly toolUseId: string
}

/**
What the user decided about a tool call that needs a permission.
*/
export type PermissionDecision = 'allow' | 'allowAll' | 'allowAlways' | 'deny'

export type PlanDecision =
  | { readonly feedback: string; readonly kind: 'feedback' }
  | { readonly kind: 'accept'; readonly permissionMode: string }
  | { readonly kind: 'keepPlanning' }

export interface RunSnapshot {
  /**
  Ids of the Agent tool calls whose subagent works in the background while the
  run is running. Missing from a node process older than the agents pill.
  */
  readonly backgroundAgentIds?: readonly string[]
  readonly blocks: readonly OutputBlock[]
  /**
  The context usage of the conversation. Missing from a node process older
  than the context usage indicator, and null while the run reported none.
  */
  readonly contextUsage?: ContextUsageInfo | null
  readonly error: string
  readonly errorDetail: string
  readonly errorKind: ErrorKind
  /**
  Whether the CLI answers in fast mode, as its init event reports it, such as
  "on", or "off" for a model without fast mode. Empty while it is unknown, and
  missing from a node process older than fast mode.
  */
  readonly fastModeState?: string
  readonly id: string
  /**
  The uuid of the latest assistant message of the run. Missing from a node
  process older than the message actions.
  */
  readonly messageId?: string
  /**
  The model that the CLI answers with, as its init event reports it, such as
  claude-opus-5-5. Missing from a node process older than the resolved model
  of the Model button, and empty while it is unknown.
  */
  readonly model?: string
  readonly output: string
  /**
  The tool call that Claude waits for the permission of. Missing from a node
  process older than the permission card.
  */
  readonly permission?: PendingPermission | null
  /**
  The plan that Claude waits for the approval of. Missing from a node process
  older than the plan card.
  */
  readonly plan?: PendingPlan | null
  /**
  Missing from a node process older than the prompt cache indicator.
  */
  readonly promptCache?: PromptCacheInfo | null
  /**
  The uuid of the prompt in the session. Missing from a node process older
  than the message actions.
  */
  readonly promptId?: string
  /**
  Questions that Claude waits for. Missing from a node process older than the
  AskUserQuestion tool.
  */
  readonly question?: PendingQuestion | null
  readonly rateLimit: RateLimitInfo | null
  readonly sessionId: string
  readonly status: RunStatus
  readonly version: number
}

export interface AccountStatus {
  readonly authMethod: string
  // The email address of a claude.ai login. Missing from a node process older
  // than the Account & Usage panel.
  readonly email?: string
  readonly error: string
  readonly installed: boolean
  readonly loggedIn: boolean
  // The organization of a claude.ai login. Missing from a node process older
  // than the Account & Usage panel.
  readonly organization?: string
  readonly subscriptionType: string
}

// The plan usage of the /usage command of the Claude CLI; see the node
// package.

export interface UsageLimit {
  readonly detail: string
  readonly name: string
  readonly percent: number
  readonly resetsAt: string
}

export interface UsageTip {
  readonly detail: string
  readonly percent: number
  readonly title: string
}

export interface UsagePeriod {
  readonly detail: string
  readonly extra: readonly string[]
  readonly label: string
  readonly tips: readonly UsageTip[]
}

export interface UsageReport {
  readonly error: string
  readonly limits: readonly UsageLimit[]
  readonly note: string
  readonly periods: readonly UsagePeriod[]
  readonly summary: string
  readonly text: string
}

// A command of the Claude CLI for the / menu, such as /compact, a skill or a
// custom command; see the node package.
export interface CliCommand {
  // Other names that run the command, such as "cost" for /usage.
  readonly aliases: readonly string[]
  readonly argumentHint: string
  readonly description: string
  readonly name: string
  readonly source: string
}

/**
A model of the initialize control response of the Claude CLI, such as the
Opus model with its display name "Opus 5.5".
*/
export interface CliModel {
  readonly description: string
  readonly displayName: string
  // The model id that the CLI resolves the choice to, such as "claude-opus-5-5".
  readonly resolvedModel: string
  // The model choice, such as "opus", or "default" for the CLI default model.
  readonly value: string
}

export interface CommandList {
  readonly commands: readonly CliCommand[]
  readonly error: string
  // The models that the CLI reported, or an empty list when it reported none.
  readonly models: readonly CliModel[]
  // The output style that the CLI uses by default, or an empty string.
  readonly outputStyle: string
  // The output styles that the CLI reported, or an empty list when it reported none.
  readonly outputStyles: readonly string[]
}

export interface CommandOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

// A hook of the settings of the Claude CLI, such as a command that runs before
// each Bash tool call; see the node package.
export interface HookEntry {
  readonly event: string
  readonly matcher: string
  readonly source: string
  readonly text: string
  readonly type: string
}

// An event of the Claude CLI that has hooks, such as PreToolUse.
export interface HookEvent {
  readonly name: string
  readonly summary: string
}

// A plugin that the Claude CLI has installed, from `claude plugin list --json`.
export interface PluginEntry {
  readonly displayName: string
  readonly enabled: boolean
  readonly id: string
  readonly scope: string
  readonly summary: string
}

// The installed plugins of the Claude CLI.
export interface PluginListing {
  // Why the plugins could not be listed, or an empty string.
  readonly error: string
  readonly plugins: readonly PluginEntry[]
}

// The hooks of the get_hooks_listing control request of the Claude CLI.
export interface HooksListing {
  // Why the hooks could not be read, or an empty string.
  readonly error: string
  readonly events: readonly HookEvent[]
  readonly hooks: readonly HookEntry[]
}

// A tool of an MCP server; see the node package.
export interface McpTool {
  readonly description: string
  readonly name: string
}

// An MCP server of the Claude CLI with its status and tools; see the node
// package.
export interface McpServer {
  // Why the server failed, or an empty string.
  readonly error: string
  readonly name: string
  // Where the server is configured, such as "user" or "project".
  readonly scope: string
  // Such as "connected", "failed", "needs-auth", "pending" or "disabled".
  readonly status: string
  readonly tools: readonly McpTool[]
  readonly version: string
}

// The MCP servers of the mcp_status control request of the Claude CLI.
export interface McpServerListing {
  // Why the MCP servers could not be listed, or an empty string.
  readonly error: string
  readonly servers: readonly McpServer[]
}

export interface McpStatusOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

// A category of the context window; see the node package.
export interface ContextUsageCategory {
  // Such as "system_prompt", "skills", "messages" or "free_space".
  readonly id: string
  // Such as "used", "free", "buffer" or "deferred".
  readonly kind: string
  readonly name: string
  readonly tokens: number
}

// The context usage of the get_context_usage control request of the Claude
// CLI; see the node package.
export interface ContextUsage {
  readonly categories: readonly ContextUsageCategory[]
  // Why the context usage could not be read, or an empty string.
  readonly error: string
  readonly maxTokens: number
  // Such as "claude-opus-5-5".
  readonly model: string
  // The used part of the context window, from 0 to 100.
  readonly percentage: number
  readonly totalTokens: number
}

export interface ContextUsageOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
  // The model alias of the chat, such as "opus".
  readonly model?: string
  readonly sessionId?: string
}

export interface HooksOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

export interface UsageOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

// What the Status panel of the /status command shows about the Claude CLI;
// see the node package.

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

export interface StatusReport {
  readonly error: string
  readonly mcpServers: readonly McpServerStatus[]
  readonly models: readonly StatusModel[]
  readonly version: string
}

export interface StatusOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

export interface StartRunOptions {
  readonly cwd: string
  // Continue in a new session instead of adding to the resumed one.
  // An effort level of the Claude CLI, or absent for its default effort.
  readonly effort?: string
  // Environment variables of the Claude CLI.
  readonly environmentVariables?: Readonly<Record<string, string>>
  // Whether the prompt turns on fast mode, the fastMode setting of the CLI.
  readonly fastMode?: boolean
  readonly forkSession?: boolean
  // A model alias of the Claude CLI, or absent for its default model.
  readonly model?: string
  // Do not save the session, such as for a side question of /btw. Ignored by
  // a node process older than side questions.
  readonly noSessionPersistence?: boolean
  // The output style that the prompt uses, such as "Explanatory". Without it, the CLI uses its own.
  readonly outputStyle?: string
  readonly permissionMode?: string
  readonly prompt: string
  // Resume the session only up to this assistant message.
  readonly resumeSessionAt?: string
  readonly sessionId: string
  // False when the prompt turns off extended thinking, the Thinking switch of the / menu.
  readonly thinking?: boolean
  // Whether the prompt turns on Ultracode, the mode of the Claude CLI setting.
  readonly ultracode?: boolean
}

export interface RewindFilesOptions {
  readonly cwd: string
  // Environment variables of the Claude CLI.
  readonly environmentVariables?: Readonly<Record<string, string>>
  readonly promptId: string
  readonly sessionId: string
}

export interface ListFilesOptions {
  // Leave out files that .gitignore lists. Defaults to true.
  readonly respectGitIgnore?: boolean
}

/**
A saved session of the Claude CLI in the workspace folder, such as a chat
started with `claude` in a terminal. The node process reads it where the CLI
runs, which is the remote host for remote workspaces.
*/
export interface SessionSummary {
  // Milliseconds since the session was last changed.
  readonly ageMs: number
  readonly sessionId: string
  readonly title: string
}

export interface SessionOptions {
  // Environment variables of the Claude CLI, such as CLAUDE_CONFIG_DIR.
  readonly environmentVariables?: Readonly<Record<string, string>>
}

export interface MockSession {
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
The sign-in that the Sign in button of the not logged in notice started:
waiting while `claude auth login` runs in the terminal, or why it failed.
*/
export interface SignInState {
  readonly error: string
  readonly status: 'failed' | 'idle' | 'waiting'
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

// How the mock CLI answers prompts that contain a text, see the mock CLI.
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

export interface MockClaudeData {
  readonly account?: MockAccount
  // The title that the CLI generates for the sessions of the mock CLI.
  readonly aiTitle?: string
  readonly chunks?: readonly string[]
  // The commands of the initialize control response of the CLI.
  readonly commands?: readonly unknown[]
  // Why the CLI cannot list its commands.
  readonly commandsError?: string
  // The get_context_usage control response of the mock CLI.
  readonly contextUsage?: unknown
  // Why the mock CLI cannot report its context usage.
  readonly contextUsageError?: string
  // The model that the init event of the mock CLI reports when no model is
  // chosen, such as claude-opus-5-5.
  readonly defaultModel?: string
  readonly delayMs?: number
  readonly events?: readonly unknown[]
  readonly exitCode?: number
  // Runs whose prompt contains this text fail, see the mock CLI.
  readonly failingPrompt?: string
  readonly files?: readonly string[]
  // Whether a Claude view that opens focuses its prompt, as it does without
  // mock data. Off by default, so that the focus event of an opening view does
  // not race with the first steps of a test.
  readonly focusOnOpen?: boolean
  // Why generate_session_title requests fail.
  readonly generatedTitleError?: string
  // The titles of the generate_session_title requests, in order.
  readonly generatedTitles?: readonly string[]
  readonly hang?: boolean
  // The get_hooks_listing control response of the mock CLI.
  readonly hooks?: unknown
  // Why the mock CLI cannot list its hooks.
  readonly hooksError?: string
  readonly isError?: boolean
  // How `claude auth login` ends, see MockLogin.
  readonly login?: MockLogin
  // How `claude auth logout` ends, see MockLogin.
  readonly logout?: MockLogin
  // The MCP servers of the mcp_status control response of the mock CLI.
  readonly mcpServers?: unknown
  // Why the mock CLI cannot list its MCP servers.
  readonly mcpStatusError?: string
  // The models of the initialize control response of the CLI.
  readonly models?: readonly unknown[]
  readonly notInstalled?: boolean
  // Why opening a web page fails, such as the help documentation. The view
  // records the pages that it opens instead of opening the browser.
  readonly openWebPageError?: string
  // The output style and the output styles of the initialize control response of the CLI.
  readonly outputStyle?: string
  readonly outputStyles?: readonly string[]
  // The installed plugins that the mock CLI lists.
  readonly plugins?: readonly PluginEntry[]
  // Why the mock CLI cannot list its plugins.
  readonly pluginsError?: string
  readonly resultText?: string
  readonly rewindError?: string
  readonly sessionId?: string
  // Saved sessions of the Claude CLI in the workspace folder.
  readonly sessions?: readonly MockSession[]
  // How long the view waits for a run to start, instead of defaultStartTimeout.
  readonly startTimeoutMs?: number
  readonly stderr?: string
  // Writes this many characters of stderr instead, which keeps long output out of the arguments.
  readonly stderrCharacters?: number
  // Prompts that the mock CLI answers differently; the first match wins.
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
  // Why the /usage command fails.
  readonly usageError?: string
  // The output of the /usage command.
  readonly usageText?: string
  // The version of the Claude CLI of the /status command, such as "2.1.353".
  readonly version?: string
}

export interface ClaudeEntry {
  // Workspace relative paths attached to the prompt. Missing in saved state
  // from before attachments.
  readonly attachments?: readonly string[]
  /**
  Ids of the Agent tool calls whose subagent works in the background while the
  run is running. Empty once the run has finished. Missing in saved state from
  before the agents pill.
  */
  readonly backgroundAgentIds?: readonly string[]
  readonly blocks: readonly OutputBlock[]
  /**
  The context usage of the conversation as the turn reported it. Missing
  while the turn reported none, and in saved state from before the context
  usage indicator.
  */
  readonly contextUsage?: ContextUsageInfo
  /**
  When the prompt was sent, in milliseconds. Missing from entries saved before
  the date separator.
  */
  readonly createdAt?: number
  readonly error: string
  readonly errorDetail: string
  readonly errorKind: ErrorKind
  readonly id: string
  /**
  The uuid of the latest assistant message of the turn, which a fork resumes
  up to. Missing in saved state from before the message actions.
  */
  readonly messageId?: string
  readonly output: string
  readonly prompt: string
  /**
  The uuid of the prompt in its session, which code can be rewound to.
  Missing in saved state from before the message actions.
  */
  readonly promptId?: string
  readonly rateLimit: RateLimitInfo | null
  /**
  The Claude CLI session of the turn. A fork continues in a new session, so
  earlier turns of a chat can belong to another session.
  */
  readonly sessionId?: string
  readonly status: RunStatus
}
