import type {
  ChildProcessWithoutNullStreams,
  SpawnOptionsWithoutStdio,
} from 'node:child_process'

export type RunStatus = 'completed' | 'failed' | 'running' | 'stopped'

export interface RunSnapshot {
  readonly error: string
  readonly id: string
  readonly output: string
  readonly sessionId: string
  readonly status: RunStatus
  readonly version: number
}

export interface StartRunOptions {
  readonly cwd?: string
  readonly prompt: string
  readonly sessionId?: string
}

export interface ConfigureOptions {
  readonly executable?: string
}

export interface MockClaudeData {
  readonly chunks?: readonly string[]
  readonly delayMs?: number
  readonly exitCode?: number
  readonly hang?: boolean
  readonly isError?: boolean
  readonly resultText?: string
  readonly sessionId?: string
  readonly stderr?: string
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

export interface ClaudeRunnerOptions {
  readonly executable?: string
  readonly spawn?: SpawnProcess
}
