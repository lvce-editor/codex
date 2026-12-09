export type ThreadActiveFlag = 'waitingOnApproval' | 'waitingOnUserInput'

export type ThreadStatus =
  | { readonly type: 'notLoaded' }
  | { readonly type: 'idle' }
  | { readonly type: 'systemError' }
  | {
      readonly activeFlags: readonly ThreadActiveFlag[]
      readonly type: 'active'
    }

export type TurnStatus = 'completed' | 'failed' | 'inProgress' | 'interrupted'

export interface TextInput {
  readonly text: string
  readonly type: 'text'
}

export type ThreadItem =
  | {
      readonly content: readonly TextInput[]
      readonly id: string
      readonly type: 'userMessage'
    }
  | {
      readonly id: string
      readonly text: string
      readonly type: 'agentMessage' | 'plan'
    }
  | {
      readonly command: string
      readonly id: string
      readonly status: string
      readonly type: 'commandExecution'
    }
  | {
      readonly id: string
      readonly type: string
      readonly [key: string]: unknown
    }

export interface CodexTurn {
  readonly completedAt: number | null
  readonly error: { readonly message?: string } | null
  readonly id: string
  readonly items: readonly ThreadItem[]
  readonly startedAt: number | null
  readonly status: TurnStatus
}

export interface CodexThread {
  readonly cliVersion: string
  readonly createdAt: number
  readonly cwd: string
  readonly id: string
  readonly name: string | null
  readonly preview: string
  readonly status: ThreadStatus
  readonly turns: readonly CodexTurn[]
  readonly updatedAt: number
}

export interface StartSessionOptions {
  readonly approvalPolicy?: string
  readonly approvalsReviewer?: string
  readonly cwd: string
  readonly effort?: string
  readonly model?: string
  readonly prompt: string
  readonly sandbox?: string
}

export interface RateLimitWindow {
  readonly resetsAt: number | null
  readonly usedPercent: number
  readonly windowDurationMins: number | null
}

export interface RateLimits {
  readonly limitName: string | null
  readonly primary: RateLimitWindow | null
  readonly secondary: RateLimitWindow | null
}

export interface ReasoningEffortOption {
  readonly description: string
  readonly reasoningEffort: string
}

export interface CodexModel {
  readonly defaultReasoningEffort: string
  readonly description: string
  readonly displayName: string
  readonly id: string
  readonly isDefault: boolean
  readonly model: string
  readonly supportedReasoningEfforts: readonly ReasoningEffortOption[]
}

export interface CodexSettings {
  readonly approvalPolicy: string | null
  readonly approvalsReviewer: string | null
  readonly model: string | null
  readonly reasoningEffort: string | null
  readonly sandboxMode: string | null
}

export interface MockCodexData {
  readonly config?: Readonly<Record<string, unknown>>
  readonly listDelayMs?: number
  readonly models?: readonly unknown[]
  readonly pageSize?: number
  readonly rateLimits?: Readonly<Record<string, unknown>> | null
  readonly threads?: readonly CodexThread[]
}
