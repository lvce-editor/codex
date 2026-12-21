/**
The caret or selected text of the prompt field, together with the prompt it was
read from, see insertLineBreak.
*/
export interface PromptSelection {
  readonly end: number
  readonly start: number
  readonly value: string
}

export interface LineBreakResult {
  // Where the caret goes: right after the new line break.
  readonly caret: number
  readonly prompt: string
}

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max)

/**
Inserts a line break at the caret, replacing the selected text, like Shift+Enter
in the prompt field. Alt+Enter does the same in the Claude Code VS Code
extension. The selection is used only when it was read from this prompt;
otherwise, for example after a prompt from the history was shown, the caret is at
the end, where the browser puts it when the field gets a new value.
*/
export const insertLineBreak = (prompt: string, selection: PromptSelection | undefined): LineBreakResult => {
  const known = selection !== undefined && selection.value === prompt
  const start = known ? clamp(Math.min(selection.start, selection.end), 0, prompt.length) : prompt.length
  const end = known ? clamp(Math.max(selection.start, selection.end), start, prompt.length) : prompt.length
  return {
    caret: start + 1,
    prompt: `${prompt.slice(0, start)}\n${prompt.slice(end)}`,
  }
}
