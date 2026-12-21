import type { CliCommand } from '../ClaudeTypes/ClaudeTypes.ts'
import { slashCommands, type SlashCommand } from '../SlashCommands/SlashCommands.ts'

const hasName = (command: Readonly<SlashCommand>, name: string, cliCommands: readonly CliCommand[]): boolean =>
  command.cliName !== undefined &&
  (name === command.cliName || cliCommands.some((cliCommand) => cliCommand.name === command.cliName && cliCommand.aliases.includes(name)))

/**
The action that a prompt runs instead of being sent, such as /clear, when the
action replaces that command of the Claude CLI. An alias of the command that
the CLI lists, such as /cost for /usage, runs the action too, like in the
Claude Code VS Code extension.
*/
export const findPromptCommand = (prompt: string, cliCommands: readonly CliCommand[] = []): SlashCommand | undefined => {
  if (!prompt.startsWith('/')) {
    return undefined
  }
  const name = prompt.slice(1)
  return slashCommands.find((command) => hasName(command, name, cliCommands))
}
