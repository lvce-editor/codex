import { createNodeRpc } from '@lvce-editor/api'
import type { NodeRpc } from '../ClaudeClient/ClaudeClient.ts'

export const createDefaultRpc = (): Promise<NodeRpc> => {
  return createNodeRpc({
    id: 'builtin.claude.cli',
  })
}
