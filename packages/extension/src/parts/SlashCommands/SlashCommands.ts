export type SlashCommandId =
  | 'feedback'
  | 'goal'
  | 'ide-context'
  | 'init'
  | 'mcp'
  | 'model'
  | 'plan'
  | 'reasoning'
  | 'review'
  | 'sketch'
  | 'status'

export interface SlashCommand {
  readonly description: string
  readonly hasSubmenu: boolean
  readonly id: SlashCommandId
  readonly label: string
  readonly supported: boolean
}

export interface SlashMenuItem {
  readonly checked: boolean
  readonly description: string
  readonly hasSubmenu: boolean
  readonly icon: string
  readonly id: string
  readonly label: string
}

export const command = (
  id: SlashCommandId,
  label: string,
  description: string,
  options: { readonly hasSubmenu?: boolean; readonly supported?: boolean } = {},
): SlashCommand => ({
  description,
  hasSubmenu: options.hasSubmenu === true,
  id,
  label,
  supported: options.supported === true,
})

export const slashCommands: readonly SlashCommand[] = [
  command(
    'review',
    'Code review',
    'Review uncommitted changes or compare against a branch',
  ),
  command('feedback', 'Feedback', 'Send feedback about this chat'),
  command('goal', 'Goal', 'Set a goal to keep pursuing'),
  command(
    'ide-context',
    'IDE context',
    'Include current selection, open files, and other context from your IDE',
  ),
  command(
    'init',
    'Init',
    'Create an AGENTS.md file with instructions for Codex',
    {
      supported: true,
    },
  ),
  command('mcp', 'MCP', 'Show MCP server status'),
  command('model', 'Model', 'Choose the model for new chats', {
    hasSubmenu: true,
    supported: true,
  }),
  command('plan', 'Plan mode', 'Turn plan mode on'),
  command('reasoning', 'Reasoning', 'Choose the reasoning effort', {
    hasSubmenu: true,
    supported: true,
  }),
  command('sketch', 'Sketch', 'Draw a sketch'),
  command('status', 'Status', 'Show rate limits and current settings', {
    supported: true,
  }),
]

export const initPrompt = [
  'Generate a file named AGENTS.md that serves as a contributor guide for this repository.',
  'Describe the project structure, the build, test and development commands,',
  'the coding style and naming conventions, the testing guidelines,',
  'and the commit and pull request guidelines used here.',
  'Keep it concise and specific to this repository.',
].join(' ')

export const slashQueryRegex = /^\/(\S*)$/
