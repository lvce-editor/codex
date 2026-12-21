import type { CliCommand } from '../ClaudeTypes/ClaudeTypes.ts'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import { isCliCommandNameMatch } from '../GetCliMenuItems/GetCliMenuItems.ts'
import { cliCommandPrefix } from '../SlashCommands/SlashCommands.ts'

/**
Whether Enter runs the item of the / menu for the lowercase query: an action
of the extension, which the menu only lists for a matching name, or a command
of the CLI whose name or alias matches the query, such as /status for /stat.
A command that only matches with its description, such as a skill that
mentions "cost" for /cost, is not run, and Enter sends the prompt instead.
*/
export const isTypedSlashItem = (item: Readonly<SlashMenuItem>, cliCommands: readonly CliCommand[], query: string): boolean => {
  if (!item.id.startsWith(cliCommandPrefix)) {
    return true
  }
  const name = item.id.slice(cliCommandPrefix.length)
  const command = cliCommands.find((candidate) => candidate.name === name)
  return command !== undefined && isCliCommandNameMatch(command, query)
}
