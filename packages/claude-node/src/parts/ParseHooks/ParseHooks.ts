import type { HookEntry, HookEvent } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const maximumHooks = 1000

const whitespaceRegex = /\s+/g

const toSingleLine = (text: string): string => text.replaceAll(whitespaceRegex, ' ').trim()

const toHookEvent = (event: unknown): HookEvent | undefined => {
  if (!isRecord(event)) {
    return undefined
  }
  const name = getString(event, 'name').trim()
  if (!name) {
    return undefined
  }
  return { name, summary: toSingleLine(getString(event, 'summary')) }
}

const toHookEntry = (hook: unknown): HookEntry | undefined => {
  if (!isRecord(hook)) {
    return undefined
  }
  const event = getString(hook, 'event').trim()
  if (!event) {
    return undefined
  }
  return {
    event,
    matcher: getString(hook, 'matcher').trim(),
    source: toSingleLine(getString(hook, 'sourceLabel') || getString(hook, 'source')),
    text: toSingleLine(getString(hook, 'displayText') || getString(hook, 'commandText')),
    type: getString(hook, 'type').trim(),
  }
}

/**
Reads the events with hooks of the get_hooks_listing control response of the
Claude CLI, such as `{ name: 'PreToolUse', summary: 'Before tool execution',
hookCount: 1 }`. Each name is listed once.
*/
export const parseHookEvents = (events: unknown): readonly HookEvent[] => {
  if (!Array.isArray(events)) {
    return []
  }
  const result: HookEvent[] = []
  const names = new Set<string>()
  for (const event of events) {
    const hookEvent = toHookEvent(event)
    if (!hookEvent || names.has(hookEvent.name)) {
      continue
    }
    names.add(hookEvent.name)
    result.push(hookEvent)
    if (result.length === maximumHooks) {
      break
    }
  }
  return result
}

/**
Reads the hooks of the get_hooks_listing control response of the Claude CLI,
such as `{ event: 'PreToolUse', matcher: 'Bash', type: 'command', displayText:
'npm test', sourceLabel: 'Project settings (.claude/settings.json)' }`.
*/
export const parseHooks = (hooks: unknown): readonly HookEntry[] => {
  if (!Array.isArray(hooks)) {
    return []
  }
  const result: HookEntry[] = []
  for (const hook of hooks) {
    const entry = toHookEntry(hook)
    if (!entry) {
      continue
    }
    result.push(entry)
    if (result.length === maximumHooks) {
      break
    }
  }
  return result
}
