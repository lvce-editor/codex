import type { ThreadItem } from '../CodexTypes/CodexTypes.ts'

export const getItemLabel = (item: Readonly<ThreadItem>): string => {
  switch (item.type) {
    case 'agentMessage':
      return 'Codex'
    case 'commandExecution':
      return 'Command'
    case 'plan':
      return 'Plan'
    case 'userMessage':
      return 'You'
    default:
      return 'Activity'
  }
}
