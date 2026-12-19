// The highlighted file, kept inside the files after the query changed.
export const getMentionSelectedIndex = (selectedIndex: number, count: number): number => Math.min(Math.max(0, selectedIndex), Math.max(0, count - 1))
