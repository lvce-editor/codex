import { defaultSettings, type ClaudeSettings } from '../ClaudeSettings/ClaudeSettings.ts'
import { findPermissionMode } from '../FindPermissionMode/FindPermissionMode.ts'
import { parseEnvironmentVariables } from '../ParseEnvironmentVariables/ParseEnvironmentVariables.ts'
import { parseTranscriptWidth } from '../ParseTranscriptWidth/ParseTranscriptWidth.ts'

const toBoolean = (value: unknown, fallback: boolean): boolean => (typeof value === 'boolean' ? value : fallback)

const toPercentage = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100 ? value : fallback

// Keeps the non-empty strings of a list. Anything else is left out, so that a
// list without valid verbs is empty and the default verbs are used.
const toStringList = (value: unknown): readonly string[] => {
  if (!Array.isArray(value)) {
    return defaultSettings.spinnerVerbs
  }
  return value.filter((item): item is string => typeof item === 'string' && item.trim() !== '').map((item) => item.trim())
}

/**
Turns the values of the settings, by name without the `claude.` prefix, into
settings. Missing or invalid values use the defaults.
*/
export const parseClaudeSettings = (values: Readonly<Partial<Record<keyof ClaudeSettings, unknown>>>): ClaudeSettings => ({
  archiveInactiveSessions: toBoolean(values.archiveInactiveSessions, defaultSettings.archiveInactiveSessions),
  attachOpenFile: toBoolean(values.attachOpenFile, defaultSettings.attachOpenFile),
  contextUsageThreshold: toPercentage(values.contextUsageThreshold, defaultSettings.contextUsageThreshold),
  disableLoginPrompt: toBoolean(values.disableLoginPrompt, defaultSettings.disableLoginPrompt),
  enableReopenClosedSessionShortcut: toBoolean(values.enableReopenClosedSessionShortcut, defaultSettings.enableReopenClosedSessionShortcut),
  environmentVariables: parseEnvironmentVariables(values.environmentVariables),
  escapeStopsClaude: toBoolean(values.escapeStopsClaude, defaultSettings.escapeStopsClaude),
  initialPermissionMode:
    typeof values.initialPermissionMode === 'string' && findPermissionMode(values.initialPermissionMode)
      ? values.initialPermissionMode
      : defaultSettings.initialPermissionMode,
  pinPrompt: toBoolean(values.pinPrompt, defaultSettings.pinPrompt),
  respectGitIgnore: toBoolean(values.respectGitIgnore, defaultSettings.respectGitIgnore),
  scrollToBottomOnSend: toBoolean(values.scrollToBottomOnSend, defaultSettings.scrollToBottomOnSend),
  showMessageTimestamps: toBoolean(values.showMessageTimestamps, defaultSettings.showMessageTimestamps),
  spinnerVerbs: toStringList(values.spinnerVerbs),
  transcriptWidth: parseTranscriptWidth(values.transcriptWidth),
  useCtrlEnterToSend: toBoolean(values.useCtrlEnterToSend, defaultSettings.useCtrlEnterToSend),
})
