// The commands of the / menu of the composer, like the slash commands of the
// Claude Code VS Code extension: the actions of the extension, followed by the
// commands, skills and custom commands that the Claude CLI lists.

export type SlashCommandId = 'attachFile' | 'clear' | 'mentionFile' | 'modes' | 'newChat' | 'usage'

export interface SlashCommand {
  // The command of the Claude CLI that this action replaces, such as "clear",
  // so the menu does not list it twice.
  readonly cliName?: string
  readonly description: string
  readonly id: SlashCommandId
  readonly label: string
  readonly section: string
}

/**
An item of the / menu: an action of the extension, or a command of the Claude
CLI with an id that starts with cliCommandPrefix.
*/
export interface SlashMenuItem {
  readonly description: string
  readonly id: string
  readonly label: string
  readonly section: string
  // Where a command of the CLI comes from, such as "user", or an empty string.
  readonly source: string
}

export interface SlashMenuState {
  // The prompt the menu was closed with. The menu stays closed until the
  // prompt changes.
  readonly dismissedPrompt: string
  readonly selectedIndex: number
}

export const slashCommands: readonly SlashCommand[] = [
  {
    description: 'Attach a workspace file to the next prompt',
    id: 'attachFile',
    label: 'Attach file…',
    section: 'Context',
  },
  {
    description: 'Send an @ mention of a workspace file',
    id: 'mentionFile',
    label: 'Mention file from this project…',
    section: 'Context',
  },
  {
    description: 'Start a new conversation',
    id: 'newChat',
    label: 'New chat',
    section: 'Context',
  },
  {
    cliName: 'clear',
    description: 'Clear the conversation and start a new session',
    id: 'clear',
    label: 'Clear session',
    section: 'Context',
  },
  {
    description: 'Choose how Claude edits and runs actions',
    id: 'modes',
    label: 'Modes',
    section: 'Mode',
  },
  {
    cliName: 'usage',
    description: 'Show your account and plan usage limits',
    id: 'usage',
    label: 'Usage',
    section: 'Account',
  },
]

/**
A prompt that opens the Account & Usage panel instead of being sent, like the
/usage command of the Claude CLI.
*/
export const usagePrompt = '/usage'

/**
A prompt that clears the conversation and starts a new session instead of
being sent, like the /clear command of the Claude CLI. The previous chat stays
available in the session history.
*/
export const clearPrompt = '/clear'

export const slashMenuTitle = 'Commands'

/**
The prefix of the ids of the commands of the Claude CLI in the / menu, such
as `cli:compact`.
*/
export const cliCommandPrefix = 'cli:'

// The section of the commands of the Claude CLI, like in the Claude Code VS
// Code extension.
export const cliCommandSection = 'Slash commands'

export const slashMenuContextKey = 'claude.slashMenuFocus'

export const closedSlashMenu: SlashMenuState = {
  dismissedPrompt: '',
  selectedIndex: 0,
}

// The menu opens for a prompt that is a slash followed by a query without
// whitespace, such as "/" or "/mod".
export const slashQueryRegex = /^\/(\S*)$/
