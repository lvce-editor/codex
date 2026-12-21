import type { OutputBlock, ThinkingBlock } from '../ClaudeTypes/ClaudeTypes.ts'

/**
A thinking block shorter than this, with no text, is not shown. Like the Claude
Code VS Code extension, a short thinking that only says it happened is hidden.
*/
const trivialThinkingMs = 1500

/**
A row of the transcript. `index` is the position in the blocks that were passed
in of the first block that the row shows, so that its key stays the same.
*/
export interface ThinkingRow {
  readonly block: OutputBlock
  readonly index: number
}

// A thinking block with no text that took less than the threshold. A redacted
// one is shown, since its row says that thinking happened. A turn keeps its only
// block, so that a turn with just a thinking still shows one.
const isTrivialThinking = (block: OutputBlock, blockCount: number): boolean =>
  block.type === 'thinking' &&
  blockCount > 1 &&
  !block.redacted &&
  !block.streaming &&
  block.text.trim() === '' &&
  (block.durationMs === undefined || block.durationMs < trivialThinkingMs)

// One thinking block that continues the other. The durations add up, and the
// merged block is redacted only when both are.
const mergeThinking = (first: ThinkingBlock, second: ThinkingBlock): ThinkingBlock => {
  const streaming = first.streaming || second.streaming
  const text = [first.text, second.text].filter((part) => part.trim() !== '').join('\n\n')
  const durationMs =
    streaming || (first.durationMs === undefined && second.durationMs === undefined) ? undefined : (first.durationMs ?? 0) + (second.durationMs ?? 0)
  return {
    redacted: first.redacted && second.redacted,
    startedAt: first.startedAt,
    streaming,
    text,
    type: 'thinking',
    ...(first.parentToolUseId !== undefined && { parentToolUseId: first.parentToolUseId }),
    ...(durationMs !== undefined && { durationMs }),
  }
}

/**
The rows that show the blocks of a turn, in order. Short thinking blocks with no
text are left out, and thinking blocks that follow each other, with no other
block between them and the same subagent, become one row like the Claude Code
VS Code extension shows them.
*/
export const mergeThinkingBlocks = (blocks: readonly OutputBlock[]): readonly ThinkingRow[] => {
  const rows: ThinkingRow[] = []
  for (const [index, block] of blocks.entries()) {
    if (isTrivialThinking(block, blocks.length)) {
      continue
    }
    const previous = rows.at(-1)
    if (previous && previous.block.type === 'thinking' && block.type === 'thinking' && previous.block.parentToolUseId === block.parentToolUseId) {
      rows[rows.length - 1] = { block: mergeThinking(previous.block, block), index: previous.index }
      continue
    }
    rows.push({ block, index })
  }
  return rows
}
