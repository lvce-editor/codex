const renameRegex = /^\/rename[ \t]+(\S.*)$/

/**
The name that a `/rename <name>` prompt gives the session, like the Claude CLI
writes it as the custom title of the session. Empty for other prompts.
*/
export const getRenameTitle = (prompt: string): string => {
  const firstLine = prompt.trim().split('\n', 1)[0] || ''
  const match = renameRegex.exec(firstLine)
  return match ? match[1].trim() : ''
}
