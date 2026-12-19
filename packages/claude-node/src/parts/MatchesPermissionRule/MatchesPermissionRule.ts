import type { PermissionRule } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'

const specialCharacterPattern = /[.+?^${}()|[\]\\]/g

const escapeRegExp = (text: string): string => text.replaceAll(specialCharacterPattern, String.raw`\$&`)

/**
Whether a Bash command matches the content of a rule: `npm init *` and the
older `npm init:*` match the command and every command that starts with it and
a space, other wildcards match any text, and otherwise the command must be the
same.
*/
const matchesCommand = (ruleContent: string, command: string): boolean => {
  const prefix = ruleContent.endsWith(':*') || ruleContent.endsWith(' *') ? ruleContent.slice(0, -2) : ''
  if (prefix) {
    return command === prefix || command.startsWith(`${prefix} `)
  }
  if (ruleContent.includes('*')) {
    const pattern = ruleContent.split('*').map(escapeRegExp).join('.*')
    return new RegExp(`^${pattern}$`, 's').test(command)
  }
  return command === ruleContent
}

const getHostname = (url: string): string => {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

/**
Whether a saved allow rule, such as `Bash(npm init *)` or
`WebFetch(domain:example.com)`, allows a tool call, so that the mock CLI runs
it without asking, like the Claude CLI. A rule without content allows every
call of its tool.
*/
export const matchesPermissionRule = (rule: Readonly<PermissionRule>, toolName: string, input: JsonRecord): boolean => {
  if (rule.toolName !== toolName) {
    return false
  }
  const { ruleContent } = rule
  if (!ruleContent) {
    return true
  }
  if (toolName === 'Bash') {
    return matchesCommand(ruleContent, getString(input, 'command'))
  }
  if (toolName === 'WebFetch' && ruleContent.startsWith('domain:')) {
    return getHostname(getString(input, 'url')) === ruleContent.slice('domain:'.length)
  }
  return ruleContent === (getString(input, 'file_path') || getString(input, 'path') || getString(input, 'url'))
}
