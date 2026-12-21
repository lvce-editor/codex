import type { ClaudeViewState } from '../Render/Render.ts'

/**
Like the Claude Code VS Code extension: while the transcript is scrolled up
from newer output, a button jumps back to the latest output.
*/
export const shouldShowJumpToLatest = (state: Readonly<Pick<ClaudeViewState, 'entries' | 'transcriptScrolledUp'>>): boolean =>
  state.transcriptScrolledUp && state.entries.length > 0

/**
Like the Claude Code VS Code extension: the jump button shows a dot while new
output arrives below the part of the transcript that the user scrolled to.
*/
export const shouldShowJumpToLatestDot = (
  state: Readonly<Pick<ClaudeViewState, 'activeRunId' | 'entries' | 'transcriptNewOutput' | 'transcriptScrolledUp'>>,
): boolean => shouldShowJumpToLatest(state) && state.transcriptNewOutput && Boolean(state.activeRunId)

/**
Whether output that the user has not seen arrived: output of the running turn
that arrives while the transcript is scrolled up. Back at the last line, or
once the turn ended, there is no new output anymore.
*/
export const getTranscriptNewOutput = (newOutput: boolean, scrolledUp: boolean, running: boolean, outputArrived: boolean): boolean => {
  if (!scrolledUp || !running) {
    return false
  }
  return newOutput || outputArrived
}
