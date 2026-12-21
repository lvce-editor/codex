// The log keeps the newest output, like the Output view of the Claude Code VS
// Code extension.
export const maximumLogCharacters = 200_000

/**
Appends output of the Claude CLI, such as a chunk of its stderr, to the log
that the Show Logs command shows. Only the newest characters are kept.
*/
export const appendLog = (log: string, text: string, maximum = maximumLogCharacters): string => {
  if (!text) {
    return log
  }
  return `${log}${text}`.slice(-maximum)
}

/**
Appends a line of its own, such as the exit code of a CLI process, after the
output so far, which can end in the middle of a line.
*/
export const appendLogLine = (log: string, line: string, maximum = maximumLogCharacters): string => {
  const separator = log && !log.endsWith('\n') ? '\n' : ''
  return appendLog(log, `${separator}${line}\n`, maximum)
}
