import type { ThreadStatus } from '../CodexTypes/CodexTypes.ts'

export const isActive = (status: Readonly<ThreadStatus>): boolean =>
  status.type === 'active'
