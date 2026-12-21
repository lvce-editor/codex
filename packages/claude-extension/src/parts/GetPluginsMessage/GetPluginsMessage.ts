import type { PluginEntry } from '../ClaudeTypes/ClaudeTypes.ts'

/**
The line of the view that lists the installed plugins of the Claude CLI.
Disabled plugins are marked, so the list says what the CLI loads.
*/
export const getPluginsMessage = (plugins: readonly Readonly<PluginEntry>[]): string => {
  if (plugins.length === 0) {
    return 'No plugins are installed.'
  }
  const names = plugins.map((plugin) => (plugin.enabled ? plugin.displayName : `${plugin.displayName} (disabled)`))
  return `Installed plugins: ${names.join(', ')}`
}
