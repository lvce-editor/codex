// A token of a highlighted code line: its text and the class names of the
// editor's syntax highlighting, for example "Token Keyword".
export interface HighlightedToken {
  readonly className: string
  readonly text: string
}

export type HighlightedLine = readonly HighlightedToken[]

/**
Gives the syntax highlighted lines of a fenced code block while rendering:
the tokens of each line, or undefined while they are not known yet or when
the language has no syntax highlighting. Rendering stays synchronous, so a
block is plain until its tokens are known.
*/
export type CodeHighlighter = (language: string, lines: readonly string[]) => readonly HighlightedLine[] | undefined

export const noHighlighter: CodeHighlighter = () => undefined
