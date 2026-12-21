/**
The key of a compaction separator, which the expanded state of its summary is
saved under. Like a thinking row, it names the turn and the position of the
block in the turn.
*/
export const getCompactKey = (entryId: string, blockIndex: number): string => `compact:${entryId}:${blockIndex}`
