// The labels of the statuses of the mcp_status control response of the Claude
// CLI, and the class name suffix of each status badge.
const statuses = new Map<string, { readonly className: string; readonly label: string }>([
  ['connected', { className: 'Connected', label: 'Connected' }],
  ['disabled', { className: 'Disabled', label: 'Disabled' }],
  ['failed', { className: 'Failed', label: 'Failed' }],
  ['needs-auth', { className: 'NeedsAuth', label: 'Needs authentication' }],
  ['pending', { className: 'Pending', label: 'Connecting…' }],
])

/**
The label of the status of an MCP server, such as "Connected" for
"connected". An unknown status is shown as it is.
*/
export const getMcpStatusLabel = (status: string): string => statuses.get(status)?.label ?? (status || 'Unknown')

/**
The class name of the status badge of an MCP server, such as
"ClaudeMcpServerStatus ClaudeMcpServerStatusFailed". An unknown status has
only the shared class name.
*/
export const getMcpStatusClassName = (status: string): string => {
  const known = statuses.get(status)
  return known ? `ClaudeMcpServerStatus ClaudeMcpServerStatus${known.className}` : 'ClaudeMcpServerStatus'
}
