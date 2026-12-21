import { defaultTranscriptWidth, type TranscriptWidth } from '../ParseTranscriptWidth/ParseTranscriptWidth.ts'

/**
The settings of the Claude Code view, named like the settings of the Claude
Code VS Code extension, for example `claude.useCtrlEnterToSend` for
`claudeCode.useCtrlEnterToSend`.
*/
export interface ClaudeSettings {
  // Whether chats that were not used for two weeks move to the Archived
  // sessions of the session history.
  readonly archiveInactiveSessions: boolean
  // Whether the file of the active editor is sent with the prompt, see
  // getActiveContextFile.
  readonly attachOpenFile: boolean
  // The percentage of the context window from which the context usage
  // indicator is shown, see getContextUsagePercentage.
  readonly contextUsageThreshold: number
  // Hide the notice that asks to log in, for example with a cloud provider.
  readonly disableLoginPrompt: boolean
  // Whether Ctrl+Shift+T reopens the chat closed last, see Reopen Closed
  // Session. Off by default, so the key keeps its meaning in the editor.
  readonly enableReopenClosedSessionShortcut: boolean
  // Extra environment variables of the Claude CLI.
  readonly environmentVariables: Readonly<Record<string, string>>
  // Whether Escape stops Claude while it works.
  readonly escapeStopsClaude: boolean
  // The permission mode new chats start in, or an empty string for the mode
  // chosen last.
  readonly initialPermissionMode: string
  // Whether a prompt stays at the top while its reply scrolls.
  readonly pinPrompt: boolean
  // Whether files that .gitignore lists are left out of the file pickers.
  readonly respectGitIgnore: boolean
  // Whether sending a prompt scrolls the transcript to its last line, also
  // when it was scrolled up.
  readonly scrollToBottomOnSend: boolean
  // Whether a date line is shown where the day changes.
  readonly showMessageTimestamps: boolean
  // The verbs that a running turn shows, one after another, such as
  // "Pondering…". An empty list uses the default verbs.
  readonly spinnerVerbs: readonly string[]
  // How wide the messages and the composer can get, see
  // getTranscriptWidthStyle.
  readonly transcriptWidth: TranscriptWidth
  // Send with Ctrl+Enter, so that Enter starts a new line.
  readonly useCtrlEnterToSend: boolean
}

export const settingsPrefix = 'claude.'

export const defaultSettings: ClaudeSettings = {
  archiveInactiveSessions: true,
  attachOpenFile: true,
  contextUsageThreshold: 50,
  disableLoginPrompt: false,
  enableReopenClosedSessionShortcut: false,
  environmentVariables: {},
  escapeStopsClaude: true,
  initialPermissionMode: '',
  pinPrompt: true,
  respectGitIgnore: true,
  scrollToBottomOnSend: true,
  showMessageTimestamps: true,
  spinnerVerbs: [],
  transcriptWidth: defaultTranscriptWidth,
  useCtrlEnterToSend: false,
}

export const settingNames: readonly (keyof ClaudeSettings)[] = Object.keys(defaultSettings) as (keyof ClaudeSettings)[]
