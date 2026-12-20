import type { ErrorKind } from '../ClaudeTypes/ClaudeTypes.ts'

const cliErrorKinds: readonly ErrorKind[] = ['billing', 'notLoggedIn', 'overloaded', 'unknown']

/**
Whether the detail of an error is the message of the Claude CLI or its API,
such as 'API Error: 529 Overloaded…'. Like the Claude Code VS Code extension,
that message is the headline of the error row.
*/
export const isCliErrorKind = (kind: ErrorKind): boolean => cliErrorKinds.includes(kind)
