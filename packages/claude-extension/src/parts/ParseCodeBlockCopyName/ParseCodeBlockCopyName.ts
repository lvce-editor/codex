import { codeBlockCopyPrefix } from '../GetCodeBlockCopyName/GetCodeBlockCopyName.ts'

export interface CodeBlockCopyTarget {
  readonly blockIndex: number
  readonly codeIndex: number
  readonly entryId: string
}

const indexRegex = /^\d+$/

const isIndex = (value: string): boolean => indexRegex.test(value)

/**
Reads a name made by getCodeBlockCopyName. The entry id is everything before the
last two colons, so an id that contains a colon is still read correctly.
Returns undefined for any other name.
*/
export const parseCodeBlockCopyName = (name: string): CodeBlockCopyTarget | undefined => {
  if (!name.startsWith(codeBlockCopyPrefix)) {
    return undefined
  }
  const rest = name.slice(codeBlockCopyPrefix.length)
  const codeColon = rest.lastIndexOf(':')
  const blockColon = codeColon === -1 ? -1 : rest.lastIndexOf(':', codeColon - 1)
  if (blockColon === -1) {
    return undefined
  }
  const entryId = rest.slice(0, blockColon)
  const blockIndex = rest.slice(blockColon + 1, codeColon)
  const codeIndex = rest.slice(codeColon + 1)
  if (!entryId || !isIndex(blockIndex) || !isIndex(codeIndex)) {
    return undefined
  }
  return { blockIndex: Number(blockIndex), codeIndex: Number(codeIndex), entryId }
}
