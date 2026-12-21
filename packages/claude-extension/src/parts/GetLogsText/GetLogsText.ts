export const noLogsMessage = 'The Claude Code CLI has not written any logs yet.'

/**
The text of the Show Logs command: the stderr of the Claude CLI processes, or
a line that says that there is none yet.
*/
export const getLogsText = (logs: string): string => (logs.trim() ? logs : noLogsMessage)
