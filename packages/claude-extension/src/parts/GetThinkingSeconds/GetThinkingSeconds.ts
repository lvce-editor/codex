/**
The duration of a thinking block in whole seconds, rounded and at least one
second, like the Claude Code VS Code extension shows it.
*/
export const getThinkingSeconds = (durationMs: number): number => Math.max(1, Math.round(durationMs / 1000))
