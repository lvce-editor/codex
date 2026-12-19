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
The approval modes of the Mode menu of the Claude Code VS Code extension, with
its labels and descriptions.
*/
export const permissionModes: readonly PermissionMode[] = [
  {
    cliValue: 'default',
    description: 'Asks before edits and most commands',
    id: 'manual',
    label: 'Manual',
  },
  {
    cliValue: 'acceptEdits',
    description: 'Edits and deletes project files without asking',
    id: 'acceptEdits',
    label: 'Accept edits',
  },
  {
    cliValue: 'plan',
    description: 'Explores and presents a plan before editing',
    id: 'plan',
    label: 'Plan',
  },
  {
    cliValue: 'auto',
    description: 'Runs what it judges lower-risk, blocks the rest, rarely asks',
    id: 'auto',
    label: 'Auto',
  },
]

export const permissionMenuTitle = 'Mode'

// Without a choice a chat runs in auto mode, like the Claude Code VS Code extension.
export const defaultPermissionModeId: PermissionModeId = 'auto'
