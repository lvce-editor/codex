export const codeBlockCopyPrefix = 'copyCodeBlock:'

/**
The name of the copy button of a code block. It names the entry, the index of
its text block in the entry and the index of the code block in that text, so
that a click copies exactly that block.
*/
export const getCodeBlockCopyName = (entryId: string, blockIndex: number, codeIndex: number): string =>
  `${codeBlockCopyPrefix}${entryId}:${blockIndex}:${codeIndex}`
