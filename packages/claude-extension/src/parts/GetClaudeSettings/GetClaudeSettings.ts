import { getPreference } from '@lvce-editor/api'
import {
  settingNames,
  settingsPrefix,
  type ClaudeSettings,
} from '../ClaudeSettings/ClaudeSettings.ts'
import { parseClaudeSettings } from '../ParseClaudeSettings/ParseClaudeSettings.ts'

export type ReadPreference = (key: string) => Promise<unknown>

const readSetting = async (
  readPreference: ReadPreference,
  name: keyof ClaudeSettings,
): Promise<readonly [keyof ClaudeSettings, unknown]> => {
  try {
    return [name, await readPreference(`${settingsPrefix}${name}`)]
  } catch {
    // A setting that cannot be read uses its default.
    return [name, undefined]
  }
}

/**
Reads the current settings. There is no event for changed settings, so the
view reads them again when they are about to be used.
*/
export const getClaudeSettings = async (
  readPreference: ReadPreference = getPreference,
): Promise<ClaudeSettings> => {
  const entries = await Promise.all(
    settingNames.map((name) => readSetting(readPreference, name)),
  )
  return parseClaudeSettings(Object.fromEntries(entries))
}
