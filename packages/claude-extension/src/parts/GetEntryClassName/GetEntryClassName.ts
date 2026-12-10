// cspell:ignore menuitemradio

import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

export const getEntryClassName = (entry: Readonly<ClaudeEntry>): string => {
  const className = `ClaudeEntry ClaudeEntry${entry.status}`
  return entry.errorKind
    ? `${className} ClaudeEntryError-${entry.errorKind}`
    : className
}
