import type { McpServer, McpServerStatus, StatusModel, StatusReport } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { parseMcpServers } from '../ParseMcpServers/ParseMcpServers.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const maximumStatusModels = 50

export interface ControlResult {
  // The error of an error response, or an empty string.
  readonly error: string
  readonly response: JsonRecord
}

export interface McpStatus {
  // Whether the CLI is still connecting servers, such as the connectors of
  // claude.ai, so the list can grow.
  readonly pending: boolean
  readonly servers: readonly McpServerStatus[]
}

/**
Returns the control response with the given request id, or undefined when
the event is another event.
*/
export const getControlResult = (event: unknown, requestId: string): ControlResult | undefined => {
  if (!isRecord(event) || getString(event, 'type') !== 'control_response' || !isRecord(event.response)) {
    return undefined
  }
  const { response } = event
  if (getString(response, 'request_id') !== requestId) {
    return undefined
  }
  if (getString(response, 'subtype') === 'error') {
    return { error: getString(response, 'error') || 'The Claude CLI could not answer the request.', response: {} }
  }
  return { error: '', response: isRecord(response.response) ? response.response : {} }
}

const toStatusModel = (model: unknown): StatusModel | undefined => {
  if (!isRecord(model)) {
    return undefined
  }
  const value = getString(model, 'value')
  const resolvedModel = getString(model, 'resolvedModel')
  return value && resolvedModel ? { resolvedModel, value } : undefined
}

const parseModels = (models: unknown): readonly StatusModel[] =>
  Array.isArray(models)
    ? models
        .map(toStatusModel)
        .filter((model) => model !== undefined)
        .slice(0, maximumStatusModels)
    : []

/**
Reads the version and models of the initialize control response, like
`{ claude_code_version: '2.1.353', models: [{ value: 'default', resolvedModel: 'claude-opus-5-5' }] }`.
*/
export const parseInitializeStatus = (response: JsonRecord): Pick<StatusReport, 'models' | 'version'> => ({
  models: parseModels(response.models),
  version: getString(response, 'claude_code_version'),
})

/**
Reads the MCP servers of the mcp_status control response, like
`{ mcpServers: [{ name: 'github', status: 'connected' }], connectorsPending: true }`.
*/
export const parseMcpStatus = (response: JsonRecord): McpStatus => {
  const servers: readonly McpServerStatus[] = parseMcpServers(response.mcpServers).map((server: Readonly<McpServer>) => ({
    name: server.name,
    status: server.status || 'unknown',
  }))
  const pending = response.connectorsPending === true || servers.some((server: Readonly<McpServerStatus>) => server.status === 'pending')
  return { pending, servers }
}

export const getStatusErrorReport = (error: string): StatusReport => ({
  error,
  mcpServers: [],
  models: [],
  version: '',
})
