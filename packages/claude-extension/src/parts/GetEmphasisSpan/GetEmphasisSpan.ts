const wordCharacterPattern = /[A-Za-z0-9]/
const whitespacePattern = /\s/
const emphasisMarkers = ['*', '_', '~~']
const emphasisCharacters = ['*', '_', '~']

export interface EmphasisSpan {
  readonly end: number
  readonly inner: string
  readonly marker: string
}

const isWordCharacter = (character: string | undefined): boolean => character !== undefined && wordCharacterPattern.test(character)

const isWhitespace = (character: string | undefined): boolean => character === undefined || whitespacePattern.test(character)

// A closing marker follows text, is not doubled, and (for `*` and `_`) is not followed by a word character.
const isClosingMarker = (text: string, position: number, marker: string): boolean => {
  const character = marker[0]
  const before = text[position - 1]
  const after = text[position + marker.length]
  if (before === character || after === character || isWhitespace(before)) {
    return false
  }
  return marker === '~~' || !isWordCharacter(after)
}

// Returns the `*italic*`, `_italic_` or `~~strike~~` span starting at index, if any.
// The opening marker must be followed by text, and `*` or `_` must not follow a word
// character. The closing marker must follow text and must not be followed by a word
// character, so `snake_case_name` and `2*3*4` stay plain text. Spans do not cross lines.
export const getEmphasisSpan = (text: string, index: number): EmphasisSpan | undefined => {
  const character = text[index]
  // Called for every character of a reply, so plain characters must return before any other work.
  if (!emphasisCharacters.includes(character)) {
    return undefined
  }
  const marker = text.startsWith('~~', index) ? '~~' : character
  if (!emphasisMarkers.includes(marker)) {
    return undefined
  }
  if (marker !== '~~' && isWordCharacter(text[index - 1])) {
    return undefined
  }
  const contentStart = index + marker.length
  if (isWhitespace(text[contentStart]) || text[contentStart] === character) {
    return undefined
  }
  for (let position = contentStart + 1; position < text.length && text[position] !== '\n'; position++) {
    if (text.startsWith(marker, position) && isClosingMarker(text, position, marker)) {
      return { end: position + marker.length, inner: text.slice(contentStart, position), marker }
    }
  }
  return undefined
}
