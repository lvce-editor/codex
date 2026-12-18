/**
Whether a command of the Claude CLI needs an argument, such as `/model
<model>`. Its argument hint names a required argument in angle brackets.
Optional arguments are in square brackets or say that they are optional, like
`/compact <optional custom summarization instructions>`.
*/
export const needsCommandArgument = (argumentHint: string): boolean => {
  const hint = argumentHint.trim()
  return hint.startsWith('<') && !hint.toLowerCase().includes('optional')
}
