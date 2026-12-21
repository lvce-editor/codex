import type { ClaudeEntry, OutputBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import { getCompactLabel } from '../GetCompactLabel/GetCompactLabel.ts'
import { getPromptWithAttachments } from '../GetPromptWithAttachments/GetPromptWithAttachments.ts'
import { getToolSummary } from '../GetToolSummary/GetToolSummary.ts'

// The line of a block of the answer, or an empty string for a block that the
// session text leaves out.
const getBlockLine = (block: Readonly<OutputBlock>, cwd: string): string => {
  // The work of subagents is summarized by their Agent tool call.
  if (block.parentToolUseId) {
    return ''
  }
  switch (block.type) {
    // A compaction is exported as its label: its summary is not part of the answer.
    case 'compact':
      return getCompactLabel(block)
    case 'text':
      return block.text.trim()
    // Thinking is not part of the answer, so the session text leaves it out.
    case 'thinking':
      return ''
    default: {
      const summary = getToolSummary(block.name, block.input, cwd)
      return summary ? `⏺ ${block.name}(${summary})` : `⏺ ${block.name}`
    }
  }
}

const getTurnText = (entry: Readonly<ClaudeEntry>, cwd: string): string => {
  const prompt = getPromptWithAttachments(entry.prompt, entry.attachments || [])
  const lines = [
    prompt
      .split('\n')
      .map((line) => (line ? `> ${line}` : '>'))
      .join('\n'),
  ]
  for (const block of entry.blocks) {
    const line = getBlockLine(block, cwd)
    if (line) {
      lines.push(line)
    }
  }
  if (entry.blocks.length === 0 && entry.output.trim()) {
    lines.push(entry.output.trim())
  }
  if (entry.error) {
    lines.push(`Error: ${entry.error}`)
  }
  return lines.join('\n\n')
}

/**
The chat as plain text for Export session, like the /export command of the
Claude CLI: each prompt after a ">", followed by the answer of Claude and a
line for each tool call.
*/
export const getSessionText = (entries: readonly ClaudeEntry[], cwd = ''): string =>
  entries.length === 0 ? '' : `${entries.map((entry) => getTurnText(entry, cwd)).join('\n\n')}\n`
