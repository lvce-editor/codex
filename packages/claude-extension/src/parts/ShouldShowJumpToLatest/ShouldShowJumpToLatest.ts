import type { ClaudeViewState } from '../Render/Render.ts'

/**
Like the Claude Code VS Code extension: while the transcript is scrolled up
from newer output, a button jumps back to the latest output.
*/
export const shouldShowJumpToLatest = (state: Readonly<Pick<ClaudeViewState, 'entries' | 'transcriptScrolledUp'>>): boolean =>
  state.transcriptScrolledUp && state.entries.length > 0
