/**
Like the Claude Code VS Code extension, a chat that is opened shows only its
latest turns. A Show older messages button above them shows this many turns
more each time it is clicked.
*/
export const olderMessagesPageSize = 20

export const showOlderMessagesName = 'showOlderMessages'

export const showOlderMessagesLabel = 'Show older messages'

/**
The index of the first turn that a chat shows when it is opened: the latest
turns are shown.
*/
export const getInitialFirstShownEntry = (entryCount: number): number => Math.max(0, entryCount - olderMessagesPageSize)

/**
The index of the first turn that the transcript shows. New turns are added
below the shown turns without hiding any of them. When turns are removed, the
transcript still shows the latest turns, up to a page of them.
*/
export const getFirstShownEntry = (entryCount: number, firstShownEntry: number): number =>
  Math.max(0, Math.min(firstShownEntry, entryCount - olderMessagesPageSize))

/**
The index of the first turn to show after Show older messages was clicked.
*/
export const getOlderFirstShownEntry = (entryCount: number, firstShownEntry: number): number =>
  Math.max(0, getFirstShownEntry(entryCount, firstShownEntry) - olderMessagesPageSize)
