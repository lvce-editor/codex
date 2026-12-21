import type { McpServer, McpTool } from '../ClaudeTypes/ClaudeTypes.ts'
import type { McpDialogState } from '../McpDialog/McpDialog.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { getMcpStatusClassName, getMcpStatusLabel } from '../GetMcpStatusLabel/GetMcpStatusLabel.ts'
import {
  mcpDialogCloseName,
  mcpDialogTitle,
  mcpDocsLabel,
  mcpDocsName,
  mcpEmptyText,
  mcpEmptyTitle,
  mcpLoadErrorPrefix,
  mcpLoadingText,
  mcpRetryLabel,
  mcpRetryName,
} from '../McpDialog/McpDialog.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderClosedDialog, renderDialog, type DialogOptions } from '../RenderDialog/RenderDialog.ts'
import { span } from '../Span/Span.ts'

const renderMcpTool = (tool: Readonly<McpTool>): TreeNode =>
  div('ClaudeMcpTool', [span('ClaudeMcpToolName', tool.name), ...(tool.description ? [span('ClaudeMcpToolDescription', tool.description)] : [])], {
    role: 'listitem',
  })

/**
An MCP server of the dialog: its name, status, where it is configured, why it
failed and its tools.
*/
export const renderMcpServer = (server: Readonly<McpServer>): TreeNode => {
  const details = [
    ...(server.scope ? [span('ClaudeMcpServerScope', server.scope)] : []),
    ...(server.version ? [span('ClaudeMcpServerVersion', server.version)] : []),
  ]
  const header = div('ClaudeMcpServerHeader', [
    span('ClaudeMcpServerName', server.name),
    span(getMcpStatusClassName(server.status), getMcpStatusLabel(server.status)),
    ...details,
  ])
  const error = server.error ? [paragraph('ClaudeMcpServerError', server.error)] : []
  const tools =
    server.tools.length > 0 ? [div('ClaudeMcpTools', server.tools.map(renderMcpTool), { ariaLabel: `${server.name} tools`, role: 'list' })] : []
  return div('ClaudeMcpServer', [header, ...error, ...tools], { ariaLabel: server.name, role: 'listitem' })
}

const renderMcpEmpty = (): TreeNode =>
  div('ClaudeMcpEmpty', [paragraph('ClaudeMcpEmptyTitle', mcpEmptyTitle), paragraph('ClaudeMcpEmptyText', mcpEmptyText)])

// Like the Claude Code VS Code extension, the error offers to read the
// servers again.
const renderMcpError = (error: string): TreeNode =>
  div('ClaudeMcpError', [span('ClaudeMcpErrorText', `${mcpLoadErrorPrefix}${error}`), button(mcpRetryName, mcpRetryLabel, 'ClaudeMcpRetry')], {
    role: 'alert',
  })

export const renderMcpContent = (dialog: Readonly<McpDialogState>): TreeNode[] => {
  const { listing } = dialog
  if (!listing) {
    return [dialog.error ? renderMcpError(dialog.error) : paragraph('ClaudeMcpLoading', mcpLoadingText)]
  }
  if (listing.error) {
    return [renderMcpError(listing.error)]
  }
  const updating = dialog.loading ? [paragraph('ClaudeMcpLoading', 'Updating…')] : []
  if (listing.servers.length === 0) {
    return [renderMcpEmpty(), ...updating]
  }
  return [div('ClaudeMcpServers', listing.servers.map(renderMcpServer), { ariaLabel: mcpDialogTitle, role: 'list' }), ...updating]
}

const mcpDialogOptions: DialogOptions = {
  classNames: {
    close: 'ClaudeMcpDialogClose',
    dialog: 'ClaudeMcpDialog',
    header: 'ClaudeMcpDialogHeader',
    title: 'ClaudeMcpDialogTitle',
  },
  closeName: mcpDialogCloseName,
  title: mcpDialogTitle,
}

/**
The MCP servers dialog of the /mcp command, over the chat like the dialog of
the Claude Code VS Code extension: the MCP servers of the Claude CLI with
their status and tools, an empty state, or why they could not be read.
See RenderDialog.
*/
export const renderMcpDialog = (dialog: Readonly<McpDialogState>): TreeNode => {
  if (!dialog.visible) {
    return renderClosedDialog()
  }
  return renderDialog(mcpDialogOptions, [
    div('ClaudeMcpDialogBody', renderMcpContent(dialog)),
    div('ClaudeMcpDialogFooter', [button(mcpDocsName, mcpDocsLabel, 'ClaudeMcpLink')]),
  ])
}
