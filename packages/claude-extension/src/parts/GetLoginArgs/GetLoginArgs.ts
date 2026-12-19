// cspell:ignore claudeai

import type { LoginMethod } from '../ClaudeTypes/ClaudeTypes.ts'

/**
The arguments of `claude auth login` for a login method, like the Claude.ai
subscription and Anthropic Console choices of the Claude Code VS Code extension.
*/
export const getLoginArgs = (method: LoginMethod): readonly string[] => {
  switch (method) {
    case 'console':
      return ['auth', 'login', '--console']
    case 'subscription':
      return ['auth', 'login', '--claudeai']
    default:
      throw new Error(`Unknown login method: ${String(method)}`)
  }
}
