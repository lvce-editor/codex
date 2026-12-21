import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

const leadingBlankLinesRegex = /^(?:[ \t]*\r?\n)+/

// Blank lines around a text block are not part of the answer. Leading spaces
// are kept, since they can start an indented code block.
const trimBlockText = (text: string): string => text.replace(leadingBlankLinesRegex, '').trimEnd()

/**
The Markdown source of the answer of a turn, which the copy button under the
answer copies: the text of Claude, without tool calls, tool output and the
text of subagents. The text parts around tool calls are separated by a blank
line. A turn without blocks, such as one saved by an older version, uses its
output.
*/
export const getResponseText = (entry: Readonly<Pick<ClaudeEntry, 'blocks' | 'output'>>): string => {
  if (entry.blocks.length === 0) {
    return trimBlockText(entry.output)
  }
  const parts: string[] = []
  for (const block of entry.blocks) {
    if (block.type !== 'text' || block.parentToolUseId) {
      continue
    }
    const text = trimBlockText(block.text)
    if (text) {
      parts.push(text)
    }
  }
  return parts.join('\n\n')
}
