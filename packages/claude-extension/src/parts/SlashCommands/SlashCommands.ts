// The commands of the / menu of the composer, like the slash commands of the
// Claude Code VS Code extension. Only commands that the extension supports are
// listed: the model and effort settings are not available to the Claude CLI
// integration yet.

export type SlashCommandId = 'attachFile' | 'clear' | 'mentionFile' | 'modes' | 'newChat' | 'usage'

export interface SlashCommand {
  readonly description: string
  readonly id: SlashCommandId
  readonly label: string
  readonly section: string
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

export const slashMenuContextKey = 'claude.slashMenuFocus'

export const closedSlashMenu: SlashMenuState = {
  dismissedPrompt: '',
  selectedIndex: 0,
}

// The menu opens for a prompt that is a slash followed by a query without
// whitespace, such as "/" or "/mod".
export const slashQueryRegex = /^\/(\S*)$/
