import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { getPromptWithAttachments } from '../GetPromptWithAttachments/GetPromptWithAttachments.ts'
import { getToolSummary } from '../GetToolSummary/GetToolSummary.ts'

const getTurnText = (entry: Readonly<ClaudeEntry>, cwd: string): string => {
  const prompt = getPromptWithAttachments(entry.prompt, entry.attachments || [])
  const lines = [
    prompt
      .split('\n')
      .map((line) => (line ? `> ${line}` : '>'))
      .join('\n'),
  ]
  for (const block of entry.blocks) {
    // The work of subagents is summarized by their Agent tool call.
    if (block.parentToolUseId) {
      continue
    }
    if (block.type === 'text') {
      if (block.text.trim()) {
        lines.push(block.text.trim())
      }
      continue
    }
    // Thinking is not part of the answer, so the session text leaves it out.
    if (block.type === 'thinking') {
      continue
    }
    const summary = getToolSummary(block.name, block.input, cwd)
    lines.push(summary ? `⏺ ${block.name}(${summary})` : `⏺ ${block.name}`)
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
