/**
The item at the index, or undefined when the index is out of range. Indexes
from the UI or from findIndex can be out of range, so callers must handle a
missing item.
*/
export const getItemAt = <T>(items: readonly T[], index: number): T | undefined => items[index]
