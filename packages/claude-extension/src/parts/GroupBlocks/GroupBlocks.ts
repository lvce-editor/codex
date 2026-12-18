import type { OutputBlock } from '../ClaudeTypes/ClaudeTypes.ts'

/**
A block of the transcript with the blocks of the subagent that its Agent tool
call started.
*/
export interface TimelineNode {
  readonly block: OutputBlock
  readonly children: readonly TimelineNode[]
}

interface MutableTimelineNode {
  readonly block: OutputBlock
  readonly children: MutableTimelineNode[]
}

/**
Nests the text and tool calls of subagents under the Agent tool call that
started them, in order, using their `parentToolUseId`. A block whose parent is
not an earlier tool call, such as an unknown one, stays at the top level.
*/
export const groupBlocks = (blocks: readonly OutputBlock[]): readonly TimelineNode[] => {
  const roots: MutableTimelineNode[] = []
  const tools = new Map<string, MutableTimelineNode>()
  for (const block of blocks) {
    const node: MutableTimelineNode = { block, children: [] }
    const parent = block.parentToolUseId ? tools.get(block.parentToolUseId) : undefined
    if (parent) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
    if (block.type === 'tool' && block.id && !tools.has(block.id)) {
      tools.set(block.id, node)
    }
  }
  return roots
}
