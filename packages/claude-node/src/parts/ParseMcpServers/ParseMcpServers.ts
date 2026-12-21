import type { McpServer, McpTool } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const maximumMcpServers = 1000

export const maximumMcpTools = 1000

const whitespaceRegex = /\s+/g

const toSingleLine = (text: string): string => text.replaceAll(whitespaceRegex, ' ').trim()

const toMcpTool = (tool: unknown): McpTool | undefined => {
  if (!isRecord(tool)) {
    return undefined
  }
  const name = getString(tool, 'name').trim()
  if (!name) {
    return undefined
  }
  return { description: toSingleLine(getString(tool, 'description')), name }
}

const parseMcpTools = (tools: unknown): readonly McpTool[] => {
  if (!Array.isArray(tools)) {
    return []
  }
  const result: McpTool[] = []
  for (const tool of tools) {
    const mcpTool = toMcpTool(tool)
    if (!mcpTool) {
      continue
    }
    result.push(mcpTool)
    if (result.length === maximumMcpTools) {
      break
    }
  }
  return result
}

const toMcpServer = (server: unknown): McpServer | undefined => {
  if (!isRecord(server)) {
    return undefined
  }
  const name = getString(server, 'name').trim()
  if (!name) {
    return undefined
  }
  const serverInfo = isRecord(server.serverInfo) ? server.serverInfo : undefined
  return {
    error: toSingleLine(getString(server, 'error')),
    name,
    scope: getString(server, 'scope').trim(),
    status: getString(server, 'status').trim(),
    tools: parseMcpTools(server.tools),
    version: serverInfo ? getString(serverInfo, 'version').trim() : '',
  }
}

/**
Reads the MCP servers of the mcp_status control response of the Claude CLI,
such as `{ name: 'github', status: 'connected', scope: 'user', tools: [{ name:
'create_issue', description: 'Create an issue' }] }`. Each name is listed once.
*/
export const parseMcpServers = (servers: unknown): readonly McpServer[] => {
  if (!Array.isArray(servers)) {
    return []
  }
  const result: McpServer[] = []
  const names = new Set<string>()
  for (const server of servers) {
    const mcpServer = toMcpServer(server)
    if (!mcpServer || names.has(mcpServer.name)) {
      continue
    }
    names.add(mcpServer.name)
    result.push(mcpServer)
    if (result.length === maximumMcpServers) {
      break
    }
  }
  return result
}
