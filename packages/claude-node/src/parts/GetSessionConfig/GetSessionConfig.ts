// cspell:ignore ultracode

import type { StartRunOptions } from '../ClaudeTypes/ClaudeTypes.ts'

/**
What a Claude CLI process was started with, apart from its session. A
follow-up prompt can be written to the process of its session only when it
needs the same; otherwise the session continues in a new process.
*/
export const getSessionConfig = (options: Readonly<StartRunOptions>, cwd: string): string => {
  const variables = options.environmentVariables || {}
  const environmentVariables = Object.keys(variables)
    .toSorted((a, b) => a.localeCompare(b))
    .map((name) => [name, variables[name]])
  return JSON.stringify({
    cwd,
    effort: options.effort || '',
    environmentVariables,
    fastMode: Boolean(options.fastMode),
    model: options.model || '',
    outputStyle: options.outputStyle || '',
    permissionMode: options.permissionMode || '',
    thinking: options.thinking !== false,
    ultracode: Boolean(options.ultracode),
  })
}

/**
Whether a prompt continues the session in its running CLI process. Forks and
prompts that resume a session up to a message need a new process.
*/
export const canReuseSession = (options: Readonly<StartRunOptions>): boolean =>
  Boolean(options.sessionId) && !options.forkSession && !options.resumeSessionAt

// CLI processes of chats that wait for a prompt. When there are more, the
// processes idle longest end, and their chats resume in a new process.
export const maximumIdleSessions = 3
