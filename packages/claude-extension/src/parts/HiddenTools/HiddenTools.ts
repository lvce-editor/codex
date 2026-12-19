import type { OutputBlock } from '../ClaudeTypes/ClaudeTypes.ts'

/**
Internal tools of the Claude CLI that the Claude Code VS Code extension does
not show in the transcript. ToolSearch loads the schemas of deferred tools,
for example with the query "select:Glob,Grep".
*/
export const hiddenToolNames: readonly string[] = ['ToolSearch']

export const isHiddenBlock = (block: Readonly<OutputBlock>): boolean => block.type === 'tool' && hiddenToolNames.includes(block.name)

/**
The blocks of a turn that the transcript shows, without calls of internal
tools and their results.
*/
export const getVisibleBlocks = (blocks: readonly OutputBlock[]): readonly OutputBlock[] =>
  blocks.some(isHiddenBlock) ? blocks.filter((block) => !isHiddenBlock(block)) : blocks
