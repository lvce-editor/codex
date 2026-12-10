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
const defaultPermissionModeId: PermissionModeId = 'manual'

export const findPermissionMode = (id: string): PermissionMode | undefined =>
  permissionModes.find((mode) => mode.id === id)

/**
The mode that the button shows and the menu checks: the chosen mode, or the
default mode when no mode was chosen.
*/
export const getCurrentPermissionModeId = (
  selectedPermissionMode: string,
): PermissionModeId =>
  findPermissionMode(selectedPermissionMode)?.id || defaultPermissionModeId

export const getPermissionLabel = (selectedPermissionMode: string): string =>
  findPermissionMode(getCurrentPermissionModeId(selectedPermissionMode))
    ?.label || ''

export const getPermissionMenuItems = (
  selectedPermissionMode: string,
): readonly PermissionMenuItem[] => {
  const current = getCurrentPermissionModeId(selectedPermissionMode)
  return permissionModes.map((mode) => ({
    ...mode,
    checked: mode.id === current,
  }))
}

/**
The index that the menu highlights when it opens: the current mode.
*/
export const getInitialPermissionIndex = (
  selectedPermissionMode: string,
): number =>
  Math.max(
    0,
    permissionModes.findIndex(
      (mode) => mode.id === getCurrentPermissionModeId(selectedPermissionMode),
    ),
  )

export const getPermissionMenuSelectedIndex = (selectedIndex: number): number =>
  Math.min(Math.max(0, selectedIndex), permissionModes.length - 1)

/**
Moves the highlight by `delta` items, wrapping around at both ends.
*/
export const movePermissionSelection = (
  selectedIndex: number,
  delta: number,
): number => {
  const count = permissionModes.length
  return (getPermissionMenuSelectedIndex(selectedIndex) + delta + count) % count
}

export const getSelectedPermissionModeId = (
  selectedIndex: number,
): PermissionModeId =>
  permissionModes[getPermissionMenuSelectedIndex(selectedIndex)]?.id ||
  defaultPermissionModeId

/**
The next mode after the current one, used by Shift+Tab.
*/
export const getNextPermissionModeId = (
  selectedPermissionMode: string,
): PermissionModeId => {
  const current = getInitialPermissionIndex(selectedPermissionMode)
  return getSelectedPermissionModeId(movePermissionSelection(current, 1))
}

/**
The `--permission-mode` value for a new prompt. It is only sent when a mode was
chosen in the picker, otherwise the CLI keeps its own default.
*/
export const getPermissionCliValue = (
  selectedPermissionMode: string,
): string | undefined => findPermissionMode(selectedPermissionMode)?.cliValue
