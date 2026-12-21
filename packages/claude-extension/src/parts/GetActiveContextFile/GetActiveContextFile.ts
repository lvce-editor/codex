import type { ClaudeViewState } from '../Render/Render.ts'
import { formatLineRange } from '../FormatLineRange/FormatLineRange.ts'

/**
The file of the active editor that is sent with the next prompt, like the open
file chip of the Claude Code VS Code extension. With selected lines, the file
has their range, such as src/math.js#L5-10. Returns an empty string when no
workspace file is open, when the user dismissed the chip of the file, or when
claude.attachOpenFile is off.
*/
export const getActiveContextFile = (
  state: Readonly<Pick<ClaudeViewState, 'activeFile' | 'activeFileDismissed' | 'activeSelectionEnd' | 'activeSelectionStart' | 'settings'>>,
): string =>
  state.settings.attachOpenFile && !state.activeFileDismissed && state.activeFile
    ? `${state.activeFile}${formatLineRange(state.activeSelectionStart, state.activeSelectionEnd)}`
    : ''
