// The accepted @ mentions of the prompt, like the mention tokens of the Claude
// Code VS Code extension. The prompt is a plain text field, so a mention is a
// range of its text. The view draws a token behind that range, and Backspace
// at the end of a token removes the whole mention. Any other edit of the text
// of a mention turns it back into plain text.

export interface PromptMention {
  // The index after the last character of the mention.
  readonly end: number
  // The index of the @ in the prompt.
  readonly start: number
}

export interface PromptEdit {
  // The end of the inserted text in the new prompt.
  readonly newEnd: number
  // The end of the replaced text in the old prompt.
  readonly oldEnd: number
  // Where the prompts start to differ.
  readonly start: number
}

export interface PromptSegment {
  readonly mention: boolean
  readonly text: string
}

const whitespaceRegex = /\s/

const isBoundary = (character: string | undefined): boolean => character === undefined || whitespaceRegex.test(character)

/**
Whether the text of the range is still a mention: an @ at the start of a word
with a path, or a quoted path with spaces, followed by whitespace or the end
of the prompt.
*/
export const isMentionAt = (prompt: string, mention: PromptMention): boolean => {
  const { end, start } = mention
  if (start < 0 || end > prompt.length || end - start < 2 || !isBoundary(prompt[start - 1]) || !isBoundary(prompt[end])) {
    return false
  }
  const text = prompt.slice(start, end)
  if (text.startsWith('@"')) {
    return text.length > 3 && text.endsWith('"') && !text.slice(2, -1).includes('"') && !text.includes('\n')
  }
  return text.startsWith('@') && !whitespaceRegex.test(text)
}

/**
The part of the old prompt that the new prompt replaced, from the longest
common prefix and suffix. When a character repeats at the edit, the edit is
placed as late as possible.
*/
export const getPromptEdit = (oldPrompt: string, newPrompt: string): PromptEdit => {
  const maxLength = Math.min(oldPrompt.length, newPrompt.length)
  let start = 0
  while (start < maxLength && oldPrompt[start] === newPrompt[start]) {
    start++
  }
  let suffix = 0
  while (suffix < maxLength - start && oldPrompt[oldPrompt.length - 1 - suffix] === newPrompt[newPrompt.length - 1 - suffix]) {
    suffix++
  }
  return { newEnd: newPrompt.length - suffix, oldEnd: oldPrompt.length - suffix, start }
}

/**
Moves the mentions after an edit of the prompt. A mention whose text the edit
changed, or which is no longer a mention, such as after typing right after it,
becomes plain text and is dropped.
*/
export const updateMentionRanges = (oldPrompt: string, newPrompt: string, mentions: readonly PromptMention[]): readonly PromptMention[] => {
  if (oldPrompt === newPrompt || mentions.length === 0) {
    return mentions
  }
  const edit = getPromptEdit(oldPrompt, newPrompt)
  const delta = edit.newEnd - edit.oldEnd
  const result: PromptMention[] = []
  for (const mention of mentions) {
    let moved: PromptMention
    if (edit.oldEnd <= mention.start) {
      moved = { end: mention.end + delta, start: mention.start + delta }
    } else if (edit.start >= mention.end) {
      moved = mention
    } else {
      continue
    }
    if (isMentionAt(newPrompt, moved)) {
      result.push(moved)
    }
  }
  return result
}

/**
Adds a mention, replacing the mentions it overlaps.
*/
export const addMention = (mentions: readonly PromptMention[], mention: PromptMention): readonly PromptMention[] =>
  [...mentions.filter((other) => other.end <= mention.start || other.start >= mention.end), mention].toSorted((a, b) => a.start - b.start)

/**
Adds the mention that ends the prompt before its trailing space, as inserted
by the @ picker and by Insert Mention, after moving the other mentions for the
change of the prompt.
*/
export const addTrailingMention = (
  oldPrompt: string,
  newPrompt: string,
  mentions: readonly PromptMention[],
  reference: string,
): readonly PromptMention[] => {
  const moved = updateMentionRanges(oldPrompt, newPrompt, mentions)
  const end = newPrompt.endsWith(' ') ? newPrompt.length - 1 : newPrompt.length
  const mention = { end, start: end - reference.length }
  if (newPrompt.slice(mention.start, mention.end) !== reference || !isMentionAt(newPrompt, mention)) {
    return moved
  }
  return addMention(moved, mention)
}

export interface MentionInput {
  readonly mentions: readonly PromptMention[]
  readonly prompt: string
  // Whether the view changed the typed text, so that the text field must show
  // the prompt again.
  readonly replaced: boolean
}

/**
Applies the text typed into the prompt to its mentions. Backspace at the end
of a mention, which deletes its last character, removes the whole mention.
*/
export const applyMentionInput = (oldPrompt: string, newPrompt: string, mentions: readonly PromptMention[]): MentionInput => {
  if (mentions.length > 0 && newPrompt.length === oldPrompt.length - 1) {
    const edit = getPromptEdit(oldPrompt, newPrompt)
    const deleted = edit.oldEnd - edit.start === 1 && edit.newEnd === edit.start
    const mention = deleted ? mentions.find((candidate) => candidate.end - 1 === edit.start && isMentionAt(oldPrompt, candidate)) : undefined
    if (mention) {
      const prompt = oldPrompt.slice(0, mention.start) + oldPrompt.slice(mention.end)
      return { mentions: updateMentionRanges(oldPrompt, prompt, mentions), prompt, replaced: true }
    }
  }
  return { mentions: updateMentionRanges(oldPrompt, newPrompt, mentions), prompt: newPrompt, replaced: false }
}

/**
The mentions that are still mentions of the prompt, in order.
*/
export const getValidMentions = (prompt: string, mentions: readonly PromptMention[]): readonly PromptMention[] => {
  const result: PromptMention[] = []
  const sorted = mentions.toSorted((a, b) => a.start - b.start)
  let previousEnd = 0
  for (const mention of sorted) {
    if (mention.start < previousEnd || !isMentionAt(prompt, mention)) {
      continue
    }
    result.push(mention)
    previousEnd = mention.end
  }
  return result
}

/**
Splits the prompt into plain text and mentions, for the layer of tokens behind
the prompt field. Returns no segments when the prompt has no mention.
*/
export const getPromptSegments = (prompt: string, mentions: readonly PromptMention[]): readonly PromptSegment[] => {
  const valid = getValidMentions(prompt, mentions)
  if (valid.length === 0) {
    return []
  }
  const segments: PromptSegment[] = []
  let index = 0
  for (const mention of valid) {
    if (mention.start > index) {
      segments.push({ mention: false, text: prompt.slice(index, mention.start) })
    }
    segments.push({ mention: true, text: prompt.slice(mention.start, mention.end) })
    index = mention.end
  }
  if (index < prompt.length) {
    segments.push({ mention: false, text: prompt.slice(index) })
  }
  return segments
}
