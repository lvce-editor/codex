const builtinToolLabels = new Map<string, string>([
  ['AskUserQuestion', 'Question'],
  ['ExitPlanMode', 'Exit plan mode'],
  ['NotebookEdit', 'Edit notebook cell'],
  ['TodoWrite', 'Update todos'],
  ['WebFetch', 'Web fetch'],
  ['WebSearch', 'Web search'],
])

const mcpServerLabels = new Map<string, string>([['github', 'GitHub']])

const mcpPrefix = 'mcp__'

const separatorPattern = /[_-]+/g

const toWords = (text: string): string => text.replaceAll(separatorPattern, ' ').trim()

const capitalize = (text: string): string => (text === '' ? text : text[0].toUpperCase() + text.slice(1))

const getMcpServerLabel = (server: string): string => mcpServerLabels.get(server) ?? capitalize(toWords(server))

/**
A tool name as people read it in a tool row. Built-in tools get a short label,
and `mcp__<server>__<tool>` becomes `<Server> MCP · <tool words>`. Any other
name, including a malformed MCP name, is returned unchanged. The raw name is
still used for matching tools and permissions.
*/
export const getToolDisplayName = (name: string): string => {
  const builtinLabel = builtinToolLabels.get(name)
  if (builtinLabel !== undefined) {
    return builtinLabel
  }
  if (!name.startsWith(mcpPrefix)) {
    return name
  }
  const [server = '', ...toolParts] = name.slice(mcpPrefix.length).split('__')
  const tool = toWords(toolParts.join('__'))
  if (server === '' || tool === '') {
    return name
  }
  return `${getMcpServerLabel(server)} MCP · ${tool}`
}
