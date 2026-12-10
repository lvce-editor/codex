/**
Like the Claude Code VS Code extension, the transcript shows the date, for
example "Thu, Dec 10", between wavy lines above the first prompt of each day.
*/

export interface DatedEntry {
  /**
  When the prompt was sent, in milliseconds. Missing from entries saved before
  the date separator.
  */
  readonly createdAt?: number
}
