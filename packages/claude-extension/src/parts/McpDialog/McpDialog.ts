import type { McpServerListing } from '../ClaudeTypes/ClaudeTypes.ts'

// The MCP servers dialog of the /mcp command, like the dialog of the Claude
// Code VS Code extension: the MCP servers of the Claude CLI with their status
// and tools.

export interface McpDialogState {
  // Why the MCP servers could not be read, or an empty string.
  readonly error: string
  // The MCP servers of the Claude CLI, or null before they were read.
  readonly listing: McpServerListing | null
  // Whether the MCP servers are being read. The previous servers stay
  // visible meanwhile.
  readonly loading: boolean
  readonly visible: boolean
}

export const closedMcpDialog: McpDialogState = {
  error: '',
  listing: null,
  loading: false,
  visible: false,
}

export const mcpDialogTitle = 'MCP servers'

export const mcpLoadingText = 'Loading MCP servers…'

export const mcpEmptyTitle = 'No MCP servers configured'

export const mcpEmptyText = 'MCP servers give Claude Code tools and data from other apps, such as GitHub, databases or design tools.'

// The error of the dialog, like in the Claude Code VS Code extension, is this
// prefix followed by the reason.
export const mcpLoadErrorPrefix = 'Couldn’t load servers: '

export const mcpRetryLabel = 'Try again'

export const mcpRetryName = 'retryMcpStatus'

export const mcpDocsLabel = 'Learn more about MCP'

export const mcpDocsName = 'openMcpDocs'

export const mcpDocsUrl = 'https://code.claude.com/docs/en/mcp'

export const mcpDialogCloseName = 'closeMcpDialog'

export const mcpDialogContextKey = 'claude.mcpDialogFocus'

export const mcpDialogFocusSelector = '.ClaudeMcpDialog'
