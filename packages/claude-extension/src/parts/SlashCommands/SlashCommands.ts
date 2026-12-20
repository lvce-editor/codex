// The commands of the / menu of the composer, like the slash commands of the
// Claude Code VS Code extension: the actions of the extension, followed by the
// commands, skills and custom commands that the Claude CLI lists.

export type SlashCommandId =
  | 'accountUsage'
  | 'attachFile'
  | 'bookmarks'
  | 'browseCommands'
  | 'clear'
  | 'effort'
  | 'exportSession'
  | 'fastMode'
  | 'generalConfig'
  | 'help'
  | 'helpDocs'
  | 'instructions'
  | 'mentionFile'
  | 'modes'
  | 'newChat'
  | 'reportProblem'
  | 'resumeSession'
  | 'rewind'
  | 'switchModel'

export interface SlashCommand {
  // The command of the Claude CLI that this action replaces, such as "clear",
  // so the menu does not list it twice. Sending it as a prompt runs the action.
  readonly cliName?: string
  readonly description: string
  // Like in the Claude Code VS Code extension, some actions are only listed
  // when they match a typed query, not for a bare slash.
  readonly filterOnly?: boolean
  readonly id: SlashCommandId
  readonly label: string
  readonly section: string
}

/**
An item of the / menu: an action of the extension, or a command of the Claude
CLI with an id that starts with cliCommandPrefix.
*/
export interface SlashMenuItem {
  // Whether the switch of an action that turns a mode on or off, such as fast
  // mode, is on. Absent for the other items, which have no switch.
  readonly checked?: boolean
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

// The section of the commands of the Claude CLI, like in the Claude Code VS
// Code extension.
export const cliCommandSection = 'Slash commands'

// The actions follow the sections and labels of the / menu of the Claude Code
// VS Code extension. Actions that need a dialog of that extension, such as MCP
// servers or Hooks, are left out.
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
    description: 'Restore code and conversation to an earlier point',
    id: 'rewind',
    label: 'Rewind',
    section: 'Context',
  },
  {
    cliName: 'export',
    description: 'Save the session as plain text to a file in the workspace',
    id: 'exportSession',
    label: 'Export session',
    section: 'Context',
  },
  {
    description: 'Show your bookmarked sessions in the session history',
    id: 'bookmarks',
    label: 'Bookmarks',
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
    description: 'Start a new conversation',
    filterOnly: true,
    id: 'newChat',
    label: 'New session',
    section: 'Context',
  },
  {
    cliName: 'resume',
    description: 'Continue a previous session',
    filterOnly: true,
    id: 'resumeSession',
    label: 'Resume session',
    section: 'Context',
  },
  {
    description: 'Choose the model of the next prompts',
    id: 'switchModel',
    label: 'Switch model',
    section: 'Model',
  },
  {
    description: 'Set how hard the model tries',
    id: 'effort',
    label: 'Effort',
    section: 'Model',
  },
  {
    cliName: 'fast',
    description: 'Toggle fast mode for faster responses',
    id: 'fastMode',
    label: 'Toggle fast mode',
    section: 'Model',
  },
  {
    cliName: 'usage',
    description: 'View account info and usage',
    id: 'accountUsage',
    label: 'Account & usage',
    section: 'Model',
  },
  {
    description: 'Choose how Claude edits and runs actions',
    id: 'modes',
    label: 'Modes',
    section: 'Mode',
  },
  {
    cliName: 'memory',
    description: 'Edit the CLAUDE.md file of this project',
    id: 'instructions',
    label: 'Instructions',
    section: 'Customize',
  },
  {
    description: 'Browse slash commands',
    id: 'browseCommands',
    label: 'Slash commands',
    section: 'Customize',
  },
  {
    description: 'Open the Claude Code extension settings',
    id: 'generalConfig',
    label: 'General config',
    section: 'Settings',
  },
  {
    description: 'Open help documentation',
    id: 'helpDocs',
    label: 'View help docs',
    section: 'Support',
  },
  {
    description: 'Report a bug of the Claude Code extension',
    id: 'reportProblem',
    label: 'Report a problem',
    section: 'Support',
  },
  {
    cliName: 'help',
    description: 'Browse slash commands',
    filterOnly: true,
    id: 'help',
    label: '/help',
    section: cliCommandSection,
  },
]

export const helpDocsUrl = 'https://code.claude.com/docs/en/overview'

export const reportProblemUrl = 'https://github.com/lvce-editor/codex/issues/new'

export const slashMenuTitle = 'Commands'

/**
The prefix of the ids of the commands of the Claude CLI in the / menu, such
as `cli:compact`.
*/
export const cliCommandPrefix = 'cli:'

export const slashMenuContextKey = 'claude.slashMenuFocus'

export const closedSlashMenu: SlashMenuState = {
  dismissedPrompt: '',
  selectedIndex: 0,
}

// The menu opens for a slash followed by a query without whitespace at the end
// of the prompt, such as "/", "/mod" or "hello /mod", like in the Claude Code
// VS Code extension. The slash starts the prompt or follows whitespace, so a
// path such as "src/a" does not open the menu.
export const slashQueryRegex = /(^|\s)\/(\S*)$/
