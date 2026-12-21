// cspell:ignore ultracode

import type { FuzzyRange } from '../FuzzyMatch/FuzzyMatch.ts'

// The commands of the / menu of the composer, like the slash commands of the
// Claude Code VS Code extension: the actions of the extension, followed by the
// commands, skills and custom commands that the Claude CLI lists.

export type SlashCommandId =
  | 'accountUsage'
  | 'attachFile'
  | 'bookmarks'
  | 'browseCommands'
  | 'clear'
  | 'contextUsage'
  | 'effort'
  | 'bugReport'
  | 'exportSession'
  | 'fastMode'
  | 'feedback'
  | 'forkSession'
  | 'generalConfig'
  | 'help'
  | 'helpDocs'
  | 'hooks'
  | 'instructions'
  | 'managePlugins'
  | 'mcpServers'
  | 'mentionFile'
  | 'modes'
  | 'newChat'
  | 'openInTerminal'
  | 'outputStyle'
  | 'reportProblem'
  | 'resumeSession'
  | 'rewind'
  | 'sideQuestion'
  | 'status'
  | 'switchModel'
  | 'thinking'
  | 'ultracode'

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
  // The characters of the label that match a typed query, shown in bold.
  readonly matches?: readonly FuzzyRange[]
  readonly section: string
  // Where a command of the CLI comes from, such as "user", or an empty string.
  readonly source: string
}

// An item of the / menu with the score of its match, used to sort the items
// while a query is typed.
export interface RankedSlashMenuItem {
  readonly item: SlashMenuItem
  readonly score: number
}

// How a command matches a typed query. A higher tier is listed first, and the
// fuzzy score of the match orders the commands within a tier. The names of the
// commands of the CLI are what is typed, so they come before the labels of the
// actions, such as /model before Switch model.
export const slashMatchTier = {
  // An alias of a command of the CLI, such as "cost" for /usage.
  alias: 2,
  // The name of a command of the CLI, such as /model.
  commandName: 4,
  // The description of a command of the CLI.
  description: 0,
  // An action whose CLI command is exactly the query, such as /help.
  exact: 5,
  // The id of an action.
  id: 1,
  // The label of an action, such as Switch model.
  label: 3,
} as const

export const getSlashScore = (tier: number, fuzzyScore: number): number => tier * 1000 + fuzzyScore

export interface SlashMenuState {
  // The prompt the menu was closed with. The menu stays closed until the
  // prompt changes.
  readonly dismissedPrompt: string
  // Whether the / button of the composer opened the menu for a prompt without
  // a slash command, such as "hello". The menu then lists the commands of a
  // bare slash, and the prompt keeps its text.
  readonly openedByButton: boolean
  readonly selectedIndex: number
}

// The section of the commands of the Claude CLI, like in the Claude Code VS
// Code extension.
export const cliCommandSection = 'Slash commands'

// The actions follow the sections, their order, the labels and the short
// descriptions of the / menu of the Claude Code VS Code extension: Context,
// Session, Model, Customize, Settings, Account, Support and Slash commands.
// Actions that need a dialog of that extension that is not implemented yet,
// such as Agents, are left out. The menu shows a section only when it
// has matching actions.
export const slashCommands: readonly SlashCommand[] = [
  {
    description: '',
    id: 'attachFile',
    label: 'Attach file',
    section: 'Context',
  },
  {
    description: '',
    id: 'mentionFile',
    label: 'Mention file from this project',
    section: 'Context',
  },
  // Like in the Claude Code VS Code extension, the /context command of the CLI
  // opens the Context usage dialog instead of printing its long tables. It is
  // listed for a typed query, like /context. Its label does not start a word
  // with "usage", so a typed /usa still selects Account and usage first.
  {
    cliName: 'context',
    description: 'Token usage',
    filterOnly: true,
    id: 'contextUsage',
    label: 'Context window',
    section: 'Context',
  },
  {
    description: 'Code and conversation',
    id: 'rewind',
    label: 'Rewind',
    section: 'Session',
  },
  {
    description: 'Bookmarked responses',
    id: 'bookmarks',
    label: 'Bookmarks',
    section: 'Session',
  },
  {
    cliName: 'export',
    description: 'Save as text',
    id: 'exportSession',
    label: 'Export session',
    section: 'Session',
  },
  {
    cliName: 'clear',
    description: 'Start a new session',
    id: 'clear',
    label: 'Clear session',
    section: 'Session',
  },
  {
    description: 'Start a new chat',
    filterOnly: true,
    id: 'newChat',
    label: 'New session',
    section: 'Session',
  },
  {
    description: '',
    id: 'openInTerminal',
    label: 'Open Claude in Terminal',
    section: 'Session',
  },
  {
    cliName: 'resume',
    description: 'Continue a previous session',
    filterOnly: true,
    id: 'resumeSession',
    label: 'Resume session',
    section: 'Session',
  },
  // Like the /fork command of the Claude Code VS Code extension, a copy of the
  // conversation opens in a new chat.
  {
    cliName: 'fork',
    description: 'Copy to a new chat',
    filterOnly: true,
    id: 'forkSession',
    label: 'Fork session',
    section: 'Session',
  },
  // Like the /btw command of the Claude Code VS Code extension, a question is
  // answered in a side card, without adding to the conversation.
  {
    cliName: 'btw',
    description: 'Ask without adding to the chat',
    filterOnly: true,
    id: 'sideQuestion',
    label: 'Side question',
    section: 'Session',
  },
  {
    description: 'Change the model',
    id: 'switchModel',
    label: 'Switch model',
    section: 'Model',
  },
  {
    // Like in the Claude Code VS Code extension, /effort without a level opens
    // the effort picker instead of asking the CLI. /effort with a level is
    // still sent to the CLI.
    cliName: 'effort',
    description: 'How hard it thinks',
    id: 'effort',
    label: 'Effort',
    section: 'Model',
  },
  // Like in the Claude Code VS Code extension, the row shows whether extended
  // thinking is on, and choosing it toggles the switch.
  {
    description: 'Toggle extended thinking mode',
    id: 'thinking',
    label: 'Thinking',
    section: 'Model',
  },
  // Like in the Claude Code VS Code extension, the row shows the Ultracode
  // switch of the Model menu, and choosing it toggles the switch.
  {
    description: 'Run workflows',
    id: 'ultracode',
    label: 'Ultracode',
    section: 'Model',
  },
  // Like /fast of the Claude CLI, the row toggles fast mode for the next
  // prompts, and shows its switch.
  {
    cliName: 'fast',
    description: '',
    id: 'fastMode',
    label: 'Toggle fast mode',
    section: 'Model',
  },
  {
    description: 'Edit and run permissions',
    id: 'modes',
    label: 'Modes',
    section: 'Model',
  },
  // Like in the Claude Code VS Code extension, the /mcp command of the CLI
  // opens the MCP servers dialog instead of asking Claude.
  {
    cliName: 'mcp',
    description: 'Connected tools',
    id: 'mcpServers',
    label: 'MCP servers',
    section: 'Customize',
  },
  {
    cliName: 'hooks',
    description: 'View hooks',
    id: 'hooks',
    label: 'Hooks',
    section: 'Customize',
  },
  // The /plugin command of the CLI opens the plugins of the Claude Code VS Code
  // extension, so the action replaces it: a typed /plugin lists the plugins.
  {
    cliName: 'plugin',
    description: '',
    id: 'managePlugins',
    label: 'Manage plugins',
    section: 'Customize',
  },
  {
    description: '',
    id: 'browseCommands',
    label: 'Slash commands',
    section: 'Customize',
  },
  // Like in the Claude Code VS Code extension, Status opens a panel with the
  // version, account, model and MCP servers instead of the CLI's /status.
  {
    cliName: 'status',
    description: '',
    id: 'status',
    label: 'Status',
    section: 'Customize',
  },
  {
    cliName: 'memory',
    description: 'CLAUDE.md file',
    id: 'instructions',
    label: 'Instructions',
    section: 'Customize',
  },
  // Like the Output style menu of the Claude Code VS Code extension, the CLI's
  // own /output-style command is replaced by this action.
  {
    cliName: 'output-style',
    description: '',
    id: 'outputStyle',
    label: 'Output style',
    section: 'Settings',
  },
  {
    description: '',
    id: 'generalConfig',
    label: 'Extension settings',
    section: 'Settings',
  },
  {
    cliName: 'usage',
    description: '',
    id: 'accountUsage',
    label: 'Account and usage',
    section: 'Account',
  },
  {
    description: '',
    id: 'helpDocs',
    label: 'View help docs',
    section: 'Support',
  },
  {
    description: '',
    id: 'reportProblem',
    label: 'Report a problem',
    section: 'Support',
  },
  {
    cliName: 'feedback',
    description: '',
    id: 'feedback',
    label: 'Feedback',
    section: 'Support',
  },
  // /bug is an alias of /feedback. It is only listed for a typed query, like
  // the other aliases of the commands of the CLI.
  {
    cliName: 'bug',
    description: '',
    filterOnly: true,
    id: 'bugReport',
    label: '/bug',
    section: 'Support',
  },
  {
    cliName: 'help',
    description: '',
    filterOnly: true,
    id: 'help',
    label: '/help',
    section: cliCommandSection,
  },
]

export const helpDocsUrl = 'https://code.claude.com/docs/en/overview'

export const reportProblemUrl = 'https://github.com/lvce-editor/codex/issues/new'

export const slashMenuTitle = 'Commands'

// The single row of the / menu when no command matches the typed query, like
// in the Claude Code VS Code extension.
export const slashNoMatchText = 'No matching commands'

/**
The prefix of the ids of the commands of the Claude CLI in the / menu, such
as `cli:compact`.
*/
export const cliCommandPrefix = 'cli:'

export const slashMenuContextKey = 'claude.slashMenuFocus'

// Set while the Effort row of the / menu is highlighted and the prompt has the
// focus: the left and right arrow keys then move its effort slider.
export const slashMenuEffortContextKey = 'claude.slashMenuEffortFocus'

export const closedSlashMenu: SlashMenuState = {
  dismissedPrompt: '',
  openedByButton: false,
  selectedIndex: 0,
}

// The title of the / button of the composer, like in the Claude Code VS Code
// extension.
export const slashButtonTitle = 'Show command menu (/)'

// The menu opens for a slash followed by a query without whitespace at the end
// of the prompt, such as "/", "/mod" or "hello /mod", like in the Claude Code
// VS Code extension. The slash starts the prompt or follows whitespace, so a
// path such as "src/a" does not open the menu.
export const slashQueryRegex = /(^|\s)\/(\S*)$/
