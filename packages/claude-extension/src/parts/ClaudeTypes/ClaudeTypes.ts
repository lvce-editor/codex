export type RunStatus = 'completed' | 'failed' | 'running' | 'stopped'

export type ErrorKind =
  | ''
  | 'billing'
  | 'exitCode'
  | 'malformedOutput'
  | 'notInstalled'
  | 'notLoggedIn'
  | 'overloaded'
  | 'unknown'
  | 'usageLimit'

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

export type ToolStatus = 'done' | 'error' | 'running'

export interface TextBlock {
  readonly text: string
  readonly type: 'text'
}

export interface ToolBlock {
  readonly id: string
  readonly input: string
  readonly name: string
  readonly result: string
  readonly status: ToolStatus
  readonly type: 'tool'
}

export type OutputBlock = TextBlock | ToolBlock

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

export interface RunSnapshot {
  readonly blocks: readonly OutputBlock[]
  readonly error: string
  readonly errorDetail: string
  readonly errorKind: ErrorKind
  readonly id: string
  readonly output: string
  /**
  Missing from a node process older than the prompt cache indicator.
  */
  readonly promptCache?: PromptCacheInfo | null
  readonly rateLimit: RateLimitInfo | null
  readonly sessionId: string
  readonly status: RunStatus
  readonly version: number
}

export interface AccountStatus {
  readonly authMethod: string
  readonly error: string
  readonly installed: boolean
  readonly loggedIn: boolean
  readonly subscriptionType: string
}

export interface StartRunOptions {
  readonly cwd: string
  readonly permissionMode?: string
  readonly prompt: string
  readonly sessionId: string
}

export interface MockAccount {
  readonly authMethod?: string
  readonly loggedIn?: boolean
  readonly subscriptionType?: string | null
}

export interface MockClaudeData {
  readonly account?: MockAccount
  readonly chunks?: readonly string[]
  readonly delayMs?: number
  readonly events?: readonly unknown[]
  readonly exitCode?: number
  readonly files?: readonly string[]
  readonly hang?: boolean
  readonly isError?: boolean
  readonly notInstalled?: boolean
  readonly resultText?: string
  readonly sessionId?: string
  readonly stderr?: string
}

export interface ClaudeEntry {
  // Workspace relative paths attached to the prompt. Missing in saved state
  // from before attachments.
  readonly attachments?: readonly string[]
  readonly blocks: readonly OutputBlock[]
  /**
  When the prompt was sent, in milliseconds. Missing from entries saved before
  the date separator.
  */
  readonly createdAt?: number
  readonly error: string
  readonly errorDetail: string
  readonly errorKind: ErrorKind
  readonly id: string
  readonly output: string
  readonly prompt: string
  readonly rateLimit: RateLimitInfo | null
  readonly status: RunStatus
}
