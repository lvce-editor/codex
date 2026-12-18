import { slashCommands, type SlashCommand } from '../SlashCommands/SlashCommands.ts'

/**
The action that a prompt runs instead of being sent, such as /clear, when the
action replaces that command of the Claude CLI.
*/
export const findPromptCommand = (prompt: string): SlashCommand | undefined =>
  slashCommands.find((command) => command.cliName !== undefined && prompt === `/${command.cliName}`)
