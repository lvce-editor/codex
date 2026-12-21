import type { CliCommand } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const maximumCommands = 1000

export const maximumAliases = 20

// A name that the / menu can show and the prompt can send, such as "compact"
// or "plugin:command".
const commandNameRegex = /^[^\s/]+$/

// The CLI adds where a command comes from to its description, such as
// " (user)".
const sourceEndingRegex = /^\((.+)\)$/

const whitespaceRegex = /\s+/g

const toSingleLine = (text: string): string => text.replaceAll(whitespaceRegex, ' ').trim()

const getSource = (command: JsonRecord): string => {
  const match = sourceEndingRegex.exec(getString(command, 'descriptionEnding').trim())
  return match ? match[1].trim() : ''
}

const getDescription = (command: JsonRecord): string => {
  // A shorter description for menus, which some commands have.
  const menuDescription = getString(command, 'menuDescription')
  if (menuDescription) {
    return toSingleLine(menuDescription)
  }
  const description = getString(command, 'description')
  const ending = getString(command, 'descriptionEnding')
  return toSingleLine(ending && description.endsWith(ending) ? description.slice(0, -ending.length) : description)
}

const isCommandName = (name: string): boolean => commandNameRegex.test(name) && !name.startsWith('_')

// Other names of the command, such as "cost" and "stats" for /usage, without
// invalid names and duplicates.
const getAliases = (command: JsonRecord, name: string): readonly string[] => {
  const { aliases } = command
  if (!Array.isArray(aliases)) {
    return []
  }
  const result = new Set<string>()
  for (const alias of aliases) {
    if (typeof alias === 'string' && alias !== name && isCommandName(alias)) {
      result.add(alias)
    }
    if (result.size === maximumAliases) {
      break
    }
  }
  return [...result]
}

const toCliCommand = (command: unknown): CliCommand | undefined => {
  if (!isRecord(command)) {
    return undefined
  }
  const name = getString(command, 'name')
  // Names that start with an underscore are internal commands of the CLI.
  if (!isCommandName(name)) {
    return undefined
  }
  return {
    aliases: getAliases(command, name),
    argumentHint: toSingleLine(getString(command, 'argumentHint')),
    description: getDescription(command),
    name,
    source: getSource(command),
  }
}

/**
Reads the commands of the initialize control response of the Claude CLI.
Each name is listed once, with the first description.
*/
export const parseCommands = (commands: unknown): readonly CliCommand[] => {
  if (!Array.isArray(commands)) {
    return []
  }
  const result: CliCommand[] = []
  const names = new Set<string>()
  for (const command of commands) {
    const cliCommand = toCliCommand(command)
    if (!cliCommand || names.has(cliCommand.name)) {
      continue
    }
    names.add(cliCommand.name)
    result.push(cliCommand)
    if (result.length === maximumCommands) {
      break
    }
  }
  return result
}
