/**
A part of a label, from start (inclusive) to end (exclusive), whose characters
match the typed query.
*/
export interface FuzzyRange {
  readonly end: number
  readonly start: number
}

export interface FuzzyMatch {
  // The ranges of the label to highlight, in order and without overlaps.
  readonly ranges: readonly FuzzyRange[]
  // Higher is a better match. Always positive.
  readonly score: number
}

// Characters that end a word, so that a query character after one of them
// matches the start of a word, like "m" in "Switch model".
const wordSeparators = ' -_:/.'

const isWordStart = (text: string, index: number): boolean => {
  if (index === 0 || wordSeparators.includes(text[index - 1])) {
    return true
  }
  // A capital letter after a lowercase one starts a word, like "M" in "switchModel".
  const character = text[index]
  const previous = text[index - 1]
  return character !== character.toLowerCase() && previous === previous.toLowerCase()
}

const findCharacter = (text: string, character: string, from: number): number => {
  for (let index = from; index < text.length; index++) {
    if (text[index].toLowerCase() === character) {
      return index
    }
  }
  return -1
}

// The indices of the text that match the characters of the needle, starting at
// the given index of the text for the first character, or undefined.
const matchFrom = (text: string, characters: readonly string[], start: number): number[] | undefined => {
  const indices = [start]
  for (let position = 1; position < characters.length; position++) {
    const index = findCharacter(text, characters[position], indices[position - 1] + 1)
    if (index === -1) {
      return undefined
    }
    indices.push(index)
  }
  return indices
}

const scoreIndices = (text: string, indices: readonly number[]): number => {
  let score = 0
  for (let position = 0; position < indices.length; position++) {
    const index = indices[position]
    score += isWordStart(text, index) ? 4 : 1
    if (position === 0) {
      continue
    }
    // A character that follows the previous match scores a bonus, a skipped character a penalty.
    const gap = index - indices[position - 1] - 1
    score += gap === 0 ? 2 : -gap
  }
  return score
}

const toRanges = (indices: readonly number[]): FuzzyRange[] => {
  const ranges: FuzzyRange[] = []
  for (const index of indices) {
    const last = ranges.at(-1)
    if (last && last.end === index) {
      ranges[ranges.length - 1] = { end: index + 1, start: last.start }
    } else {
      ranges.push({ end: index + 1, start: index })
    }
  }
  return ranges
}

/**
Matches the query against the text as a subsequence, ignoring case, like the
fuzzy filters of editors: every character of the query must appear in the text
in the same order, but not necessarily next to each other. The query is taken
literally, so characters such as "(" are not special. A match scores more when
its characters start words or follow each other, and less for every skipped
character between them. The best match over all starting positions is used, so
"mem" matches the word "memory" in "import-memory". A match whose skipped
characters outweigh its bonuses, such as "tmp" in "Mention file from this
project", does not match, so that a scattered match in a long label is not
listed. With startsWord, the match must begin at the start of a word, which
keeps a sentence such as "Open Claude in Terminal" from matching "audit".
Returns undefined when the text does not match.
*/
export const fuzzyMatch = (text: string, query: string, startsWord = false): FuzzyMatch | undefined => {
  const characters = [...query.toLowerCase()]
  if (characters.length === 0) {
    return undefined
  }
  let best: { readonly indices: readonly number[]; readonly score: number } | undefined
  for (let start = 0; start < text.length; start++) {
    if (text[start].toLowerCase() !== characters[0] || (startsWord && !isWordStart(text, start))) {
      continue
    }
    const indices = matchFrom(text, characters, start)
    if (!indices) {
      continue
    }
    const score = scoreIndices(text, indices)
    if (score > 0 && (!best || score > best.score)) {
      best = { indices, score }
    }
  }
  return best ? { ranges: toRanges(best.indices), score: best.score } : undefined
}
