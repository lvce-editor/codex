import type { HookEntry, HooksListing } from '../ClaudeTypes/ClaudeTypes.ts'

// The hooks of one event of the Hooks dialog, such as PreToolUse.
export interface HookGroup {
  readonly hooks: readonly HookEntry[]
  readonly name: string
  // What the event is, such as "Before tool execution", or an empty string.
  readonly summary: string
}

/**
Groups the hooks of the Claude CLI by event, in the order of the events that
the CLI lists. Hooks of an event that the CLI does not list follow, so that
no hook is hidden. Events without hooks are left out.
*/
export const getHookGroups = (listing: Readonly<HooksListing>): readonly HookGroup[] => {
  const summaries = new Map<string, string>()
  for (const event of listing.events) {
    if (!summaries.has(event.name)) {
      summaries.set(event.name, event.summary)
    }
  }
  const hooksByEvent = new Map<string, HookEntry[]>()
  for (const name of summaries.keys()) {
    hooksByEvent.set(name, [])
  }
  for (const hook of listing.hooks) {
    const hooks = hooksByEvent.get(hook.event)
    if (hooks) {
      hooks.push(hook)
    } else {
      hooksByEvent.set(hook.event, [hook])
    }
  }
  const groups: HookGroup[] = []
  for (const [name, hooks] of hooksByEvent) {
    if (hooks.length > 0) {
      groups.push({ hooks, name, summary: summaries.get(name) || '' })
    }
  }
  return groups
}
