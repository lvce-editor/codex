// cspell:ignore backgrounded

import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getNumber } from '../GetNumber/GetNumber.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord, maximumToolResultCharacters } from '../StreamJsonParser/StreamJsonParser.ts'
import { updateBlock } from '../UpdateBlock/UpdateBlock.ts'

const getToolPosition = (state: StreamState, id: string): number | undefined => {
  const position = state.blocks.findIndex((block) => block.type === 'tool' && block.id === id)
  return position === -1 ? undefined : position
}

const handleTaskStarted = (state: StreamState, event: JsonRecord): StreamState => {
  const id = getString(event, 'tool_use_id')
  if (!id || event.is_backgrounded !== true || state.backgroundAgentIds.includes(id)) {
    return state
  }
  const next = { ...state, backgroundAgentIds: [...state.backgroundAgentIds, id] }
  // The subagent still works when its tool result arrived first.
  return updateBlock(next, getToolPosition(next, id), (block) =>
    block.type === 'tool' && block.status === 'done' ? { ...block, status: 'running' } : block,
  )
}

const handleTaskNotification = (state: StreamState, event: JsonRecord, now: number): StreamState => {
  const id = getString(event, 'tool_use_id')
  if (!id) {
    return state
  }
  const usage = isRecord(event.usage) ? event.usage : {}
  const startedAt = state.toolStartedAt[id]
  const durationMs = getNumber(usage, 'duration_ms', startedAt === undefined ? -1 : Math.max(0, now - startedAt))
  // The summary is the report of the subagent, which replaces the result that
  // only told that it started in the background.
  const summary = getString(event, 'summary')
  const next = { ...state, backgroundAgentIds: state.backgroundAgentIds.filter((item) => item !== id) }
  return updateBlock(next, getToolPosition(next, id), (block) =>
    block.type === 'tool'
      ? {
          ...block,
          ...(durationMs >= 0 && { durationMs }),
          ...(summary && { result: summary.slice(0, maximumToolResultCharacters) }),
          status: getString(event, 'status') === 'completed' ? 'done' : 'error',
        }
      : block,
  )
}

/**
Handles the `task_started` and `task_notification` system events of the
Claude CLI, which report when the subagent of an Agent tool call starts and
finishes, such as `{ subtype: 'task_notification', tool_use_id, status:
'completed', summary, usage: { duration_ms } }`.
*/
export const handleTaskEvent = (state: StreamState, event: JsonRecord, now: number): StreamState => {
  switch (getString(event, 'subtype')) {
    case 'task_notification':
      return handleTaskNotification(state, event, now)
    case 'task_started':
      return handleTaskStarted(state, event)
    default:
      return state
  }
}
