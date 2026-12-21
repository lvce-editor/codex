import type { PluginEntry, PluginListing } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const maximumPlugins = 500

const invalidListingError = 'The Claude CLI did not list its plugins.'

const toPluginEntry = (plugin: unknown): PluginEntry | undefined => {
  if (!isRecord(plugin)) {
    return undefined
  }
  const id = getString(plugin, 'id')
  if (!id) {
    return undefined
  }
  return {
    displayName: getString(plugin, 'displayName') || id,
    enabled: plugin.enabled === true,
    id,
    scope: getString(plugin, 'scope'),
    summary: getString(plugin, 'summary'),
  }
}

/**
Reads the plugins that `claude plugin list --json` prints: an array of objects
with an id, such as "privacy@builtin", and a displayName, summary, scope and
enabled flag. Entries without an id are skipped. Output that is not an array
is an error.
*/
export const parsePlugins = (text: string): PluginListing => {
  let data: unknown
  try {
    data = JSON.parse(text.trim())
  } catch {
    return { error: invalidListingError, plugins: [] }
  }
  if (!Array.isArray(data)) {
    return { error: invalidListingError, plugins: [] }
  }
  const plugins: PluginEntry[] = []
  for (const item of data) {
    const plugin = toPluginEntry(item)
    if (plugin) {
      plugins.push(plugin)
    }
    if (plugins.length === maximumPlugins) {
      break
    }
  }
  return { error: '', plugins }
}
