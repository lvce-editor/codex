// cspell:ignore autocompact

import type { ContextUsage, ContextUsageCategory } from '../ClaudeTypes/ClaudeTypes.ts'
import { formatContextTokens } from '../FormatContextTokens/FormatContextTokens.ts'

/**
A category of the Context usage dialog: a row of its table and a segment of
its bar.
*/
export interface ContextUsageRow {
  // The class name of the color of the category, such as
  // "ClaudeContextColorSkills".
  readonly colorClassName: string
  readonly name: string
  // The share of the context window, like "1.9%", or an empty string when
  // its size is not known.
  readonly percent: string
  // The share of the context window from 0 to 100, for the width of the
  // segment of the bar.
  readonly share: number
  // Like "7.6k".
  readonly tokens: string
}

// The colors of the categories of the CLI, like in the Claude Code VS Code
// extension. Other categories have a neutral color.
const colorNames = new Map<string, string>([
  ['autocompact_buffer', 'Buffer'],
  ['custom_agents', 'Agents'],
  ['free_space', 'Free'],
  ['mcp_instructions', 'McpInstructions'],
  ['mcp_server_instructions', 'McpInstructions'],
  ['mcp_tools', 'McpTools'],
  ['memory_files', 'MemoryFiles'],
  ['messages', 'Messages'],
  ['skills', 'Skills'],
  ['system_prompt', 'SystemPrompt'],
  ['system_tools', 'SystemTools'],
])

const getColorClassName = (category: Readonly<ContextUsageCategory>): string => {
  const known = colorNames.get(category.id)
  if (known) {
    return `ClaudeContextColor${known}`
  }
  if (category.kind === 'free') {
    return 'ClaudeContextColorFree'
  }
  if (category.kind === 'buffer') {
    return 'ClaudeContextColorBuffer'
  }
  return 'ClaudeContextColorOther'
}

// The used categories come first, then the free space and the buffer for
// automatic compaction, like the bar of the Claude Code VS Code extension.
const getOrder = (category: Readonly<ContextUsageCategory>): number => {
  if (category.kind === 'free' || category.id === 'free_space') {
    return 1
  }
  if (category.kind === 'buffer' || category.id === 'autocompact_buffer') {
    return 2
  }
  return 0
}

const toRow = (category: Readonly<ContextUsageCategory>, maxTokens: number): ContextUsageRow => {
  // Rounded, so that the width of the segment is a short number.
  const share = maxTokens > 0 ? Math.round(Math.min(100, (category.tokens / maxTokens) * 100) * 1000) / 1000 : 0
  return {
    colorClassName: getColorClassName(category),
    name: category.name,
    percent: maxTokens > 0 ? `${share.toFixed(1)}%` : '',
    share,
    tokens: formatContextTokens(category.tokens),
  }
}

/**
The categories of the context usage for the Context usage dialog, in the
order of its bar. Deferred tools, which are not in the context window until
Claude loads them, and empty categories are left out.
*/
export const getContextUsageRows = (usage: Readonly<ContextUsage>): readonly ContextUsageRow[] => {
  const { maxTokens } = usage
  const shown = usage.categories.filter((category) => category.kind !== 'deferred' && category.tokens > 0)
  // A stable sort keeps the order of the CLI within each group.
  const sorted = shown.toSorted((a, b) => getOrder(a) - getOrder(b))
  return sorted.map((category) => toRow(category, maxTokens))
}
