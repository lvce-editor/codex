import { usageCommand } from '../ClaudeArgs/ClaudeArgs.ts'

export const isUsageCommand = (args: readonly string[]): boolean => args[0] === '-p' && args[1] === usageCommand
