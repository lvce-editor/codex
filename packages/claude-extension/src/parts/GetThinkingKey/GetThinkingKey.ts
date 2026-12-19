/**
The key of a thinking row, which its expanded state is saved under. It names the
turn and the position of the block in the turn, like the copy buttons of code
blocks, so that the key stays the same when the transcript is rendered again.
*/
export const getThinkingKey = (entryId: string, blockIndex: number): string => `thinking:${entryId}:${blockIndex}`
