import { createNodeRpc } from '@lvce-editor/api'
import type { NodeRpc } from '../CodexClient/CodexClient.ts'

export const createDefaultRpc = (): Promise<NodeRpc> => {
  return createNodeRpc({
    id: 'builtin.codex.app-server',
  })
}
