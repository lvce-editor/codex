/**
Whether the prompt has no text to send. Spaces and newlines count as blank,
like the Claude Code VS Code extension, which keeps Send disabled for them.
*/
export const isPromptBlank = (prompt: string): boolean => prompt.trim() === ''
