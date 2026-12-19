// The output of the mock `claude` CLI used by tests. It contains the same
// stream-json events as `claude -p --output-format stream-json --verbose
// --include-partial-messages`, and the output of `claude auth status --json`.
// It does not use node APIs, so the node mock CLI process and the in-memory
// mock in the extension worker (for example on the web) share it.

export interface MockOutputLine {
  /**
  Milliseconds to wait before writing the line.
  */
  readonly delayMs: number
  readonly line: string
}

export interface MockRunOutput {
  readonly exitCode: number
  /**
  The CLI keeps running after writing its output.
  */
  readonly hang: boolean
  /**
  The output contains the result of the turn. Like the Claude CLI, the mock CLI
  then waits for the next prompt; otherwise it exits after the output.
  */
  readonly hasResult: boolean
  readonly lines: readonly MockOutputLine[]
  readonly stderr: string
}

export interface MockAuthStatusOutput {
  readonly exitCode: number
  readonly stdout: string
}

export const defaultSessionId = 'mock-session-1'

export const mockMessageId = 'mock-message-1'
