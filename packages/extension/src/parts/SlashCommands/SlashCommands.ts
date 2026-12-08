import type { CodexViewState } from '../ViewState/ViewState.ts'
import {
  getCurrentEffort,
  getCurrentModelId,
  getEffortLabel,
  getEffortOptions,
  getModelLabel,
} from '../ComposerSettings/ComposerSettings.ts'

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

const command = (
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

const slashQueryRegex = /^\/(\S*)$/

export const getSlashQuery = (prompt: string): string | undefined => {
  const match = slashQueryRegex.exec(prompt)
  return match ? match[1].toLowerCase() : undefined
}

export const findSlashCommand = (prompt: string): SlashCommand | undefined => {
  const query = getSlashQuery(prompt.trim())
  if (!query) {
    return undefined
  }
  return slashCommands.find(
    (candidate) =>
      candidate.id === query ||
      candidate.label.toLowerCase().replaceAll(' ', '-') === query,
  )
}

const matchesQuery = (
  candidate: Readonly<SlashCommand>,
  query: string,
): boolean => {
  if (!query) {
    return true
  }
  const label = candidate.label.toLowerCase()
  return (
    candidate.id.startsWith(query) ||
    label.startsWith(query) ||
    label.split(' ').some((word) => word.startsWith(query))
  )
}

const getDescription = (
  state: Readonly<CodexViewState>,
  candidate: Readonly<SlashCommand>,
): string => {
  if (candidate.id === 'model') {
    return getModelLabel(state) || candidate.description
  }
  if (candidate.id === 'reasoning') {
    return getEffortLabel(getCurrentEffort(state)) || candidate.description
  }
  return candidate.description
}

const getCommandItems = (
  state: Readonly<CodexViewState>,
): readonly SlashMenuItem[] => {
  const query = getSlashQuery(state.prompt)
  if (query === undefined) {
    return []
  }
  return slashCommands
    .filter((candidate) => matchesQuery(candidate, query))
    .map((candidate) => ({
      checked: false,
      description: getDescription(state, candidate),
      hasSubmenu: candidate.hasSubmenu,
      icon: candidate.id,
      id: candidate.id,
      label: candidate.label,
    }))
}

const getModelItems = (
  state: Readonly<CodexViewState>,
): readonly SlashMenuItem[] => {
  const current = getCurrentModelId(state)
  return state.models.map((model) => ({
    checked: model.id === current,
    description: model.description,
    hasSubmenu: false,
    icon: 'model',
    id: `model:${model.id}`,
    label: model.displayName,
  }))
}

const getReasoningItems = (
  state: Readonly<CodexViewState>,
): readonly SlashMenuItem[] => {
  const current = getCurrentEffort(state)
  return getEffortOptions(state).map((option) => ({
    checked: option.reasoningEffort === current,
    description: option.description,
    hasSubmenu: false,
    icon: 'reasoning',
    id: `reasoning:${option.reasoningEffort}`,
    label: getEffortLabel(option.reasoningEffort),
  }))
}

export const getSlashMenuItems = (
  state: Readonly<CodexViewState>,
): readonly SlashMenuItem[] => {
  if (state.mode !== 'list') {
    return []
  }
  if (state.slashMenu.submenu === 'model') {
    return getModelItems(state)
  }
  if (state.slashMenu.submenu === 'reasoning') {
    return getReasoningItems(state)
  }
  if (state.prompt === state.slashMenu.dismissedPrompt) {
    return []
  }
  return getCommandItems(state)
}

export const isSlashMenuOpen = (state: Readonly<CodexViewState>): boolean =>
  getSlashMenuItems(state).length > 0

export const getSelectedIndex = (state: Readonly<CodexViewState>): number => {
  const count = getSlashMenuItems(state).length
  if (count === 0) {
    return -1
  }
  return Math.min(Math.max(0, state.slashMenu.selectedIndex), count - 1)
}

export const moveSelection = (
  state: Readonly<CodexViewState>,
  delta: number,
): number => {
  const count = getSlashMenuItems(state).length
  if (count === 0) {
    return 0
  }
  return (getSelectedIndex(state) + delta + count) % count
}

export const getSubmenuSelectedIndex = (
  state: Readonly<CodexViewState>,
): number => {
  const index = getSlashMenuItems(state).findIndex((item) => item.checked)
  return Math.max(0, index)
}
