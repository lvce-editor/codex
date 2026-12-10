import type { ThreadStatus } from '../CodexTypes/CodexTypes.ts'

// Same limit as the node client, see maximumSessionCount in codexClient.ts.
export const maximumSessionCount = 50

export const activeStatus: ThreadStatus = { activeFlags: [], type: 'active' }
