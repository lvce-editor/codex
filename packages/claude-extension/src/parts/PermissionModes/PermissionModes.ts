export type PermissionModeId = 'acceptEdits' | 'auto' | 'manual' | 'plan'

export interface PermissionMode {
  /**
  The value passed to `claude --permission-mode`.
  */
  readonly cliValue: string
  readonly description: string
  readonly id: PermissionModeId
  readonly label: string
}

export interface PermissionMenuItem extends PermissionMode {
  readonly checked: boolean
}

export interface PermissionMenuState {
  readonly selectedIndex: number
  readonly visible: boolean
}

export interface PermissionSelection {
  /**
  The id of the chosen mode, or an empty string when no mode was chosen.
  */
  readonly selectedPermissionMode: string
}

/**
The approval modes of the Modes picker of the Claude Code VS Code extension.
*/
export const permissionModes: readonly PermissionMode[] = [
  {
    cliValue: 'default',
    description: 'Claude will ask for approval before making each edit',
    id: 'manual',
    label: 'Manual',
  },
  {
    cliValue: 'acceptEdits',
    description: 'Claude will edit your selected text or the whole file',
    id: 'acceptEdits',
    label: 'Edit automatically',
  },
  {
    cliValue: 'plan',
    description:
      'Claude will explore the code and present a plan before editing',
    id: 'plan',
    label: 'Plan',
  },
  {
    cliValue: 'auto',
    description:
      'Claude will approve actions that pass a safety check and pause for anything risky',
    id: 'auto',
    label: 'Auto',
  },
]

export const permissionMenuTitle = 'Modes'

// Without a choice the CLI runs in its default, manual, approval mode.
export const defaultPermissionModeId: PermissionModeId = 'manual'
