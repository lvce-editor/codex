import { NodeRpcProcess } from '@lvce-editor/rpc'
import { commandMap } from './claudeClient.ts'

await NodeRpcProcess.create({ commandMap })
