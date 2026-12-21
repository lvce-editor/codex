/**
The click name of a footnote reference or of the back-link of a note, such as
`footnote:ClaudeFootnote-run-1-0-note-1`. It names the element that the click
focuses, which scrolls it into view inside the transcript.
*/
export const footnoteClickPrefix = 'footnote:'

const footnoteIdPattern = /^ClaudeFootnote-[\w-]+$/
const unsafeIdCharacterPattern = /[^\w-]/g

/**
The start of the element ids of the footnotes of one text block. It names the
entry and the index of the text block in the entry, like the copy buttons of
code blocks, so that two answers with a [^1] each get different ids. Other
characters than letters, digits, `_` and `-` are replaced, so that the id
works as a `#id` selector.
*/
export const getFootnoteIdPrefix = (entryId: string, blockIndex: number): string =>
  `ClaudeFootnote-${entryId.replaceAll(unsafeIdCharacterPattern, '_')}-${blockIndex}`

// The id of the first reference to footnote `number`; the back-link of the note focuses it.
export const getFootnoteReferenceId = (idPrefix: string, number: number): string => `${idPrefix}-ref-${number}`

// The id of the note of footnote `number`; its references focus it.
export const getFootnoteNoteId = (idPrefix: string, number: number): string => `${idPrefix}-note-${number}`

// Whether a click name holds an id that getFootnoteIdPrefix can create, so that a crafted name cannot form another selector.
export const isFootnoteElementId = (id: string): boolean => footnoteIdPattern.test(id)
