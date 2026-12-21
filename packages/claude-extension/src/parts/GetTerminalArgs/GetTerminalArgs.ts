/**
The arguments of the Claude CLI in an integrated terminal, like the Open
Claude in Terminal action of the Claude Code VS Code extension. A chat with a
session resumes it, and a chat without one, before its first prompt, starts a
new session.
*/
export const getTerminalArgs = (sessionId: string): readonly string[] => (sessionId ? ['--resume', sessionId] : [])
