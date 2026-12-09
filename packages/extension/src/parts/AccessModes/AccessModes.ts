import type { CodexSettings } from '../CodexTypes/CodexTypes.ts'

export type AccessModeId = 'ask' | 'auto' | 'full'

export interface AccessMode {
  readonly approvalPolicy: string
  readonly approvalsReviewer: string
  readonly description: string
  readonly id: AccessModeId
  readonly label: string
  readonly sandbox: string
}

export interface AccessMenuItem extends AccessMode {
  readonly checked: boolean
}

export interface AccessSelection {
  readonly selectedAccess: string
  readonly settings: CodexSettings | undefined
}

export interface AccessMenuSelection extends AccessSelection {
  readonly accessMenu: {
    readonly selectedIndex: number
    readonly visible: boolean
  }
}

/**
The access modes of the access picker of the Codex VS Code extension, with
the app-server settings that each mode applies to a new chat.
*/
export const accessModes: readonly AccessMode[] = [
  {
    approvalPolicy: 'on-request',
    approvalsReviewer: 'user',
    description: 'Always ask to edit external files and use the internet',
    id: 'ask',
    label: 'Ask for approval',
    sandbox: 'workspace-write',
  },
  {
    approvalPolicy: 'on-request',
    approvalsReviewer: 'auto_review',
    description: 'Only ask for actions detected as potentially unsafe',
    id: 'auto',
    label: 'Approve for me',
    sandbox: 'workspace-write',
  },
  {
    approvalPolicy: 'never',
    approvalsReviewer: 'user',
    description:
      'Unrestricted access to the internet and any file on your computer',
    id: 'full',
    label: 'Full access',
    sandbox: 'danger-full-access',
  },
]

export const accessMenuTitle = 'How should Codex actions be approved?'

const sandboxLabels: Readonly<Record<string, string>> = {
  'read-only': 'Read only',
  'workspace-write': 'Workspace write',
}

const autoReviewers = new Set(['auto_review', 'guardian_subagent'])

const askPolicies = new Set(['on-request', 'untrusted'])

export const findAccessMode = (id: string): AccessMode | undefined =>
  accessModes.find((mode) => mode.id === id)

/**
The access mode that matches the Codex configuration, or an empty string
when the configuration matches none of the modes, for example a read-only
sandbox.
*/
export const getConfiguredAccessMode = (
  settings: CodexSettings | undefined,
): AccessModeId | '' => {
  if (!settings) {
    return ''
  }
  const { approvalPolicy, approvalsReviewer, sandboxMode } = settings
  if (sandboxMode === 'danger-full-access') {
    return 'full'
  }
  if (sandboxMode !== 'workspace-write') {
    return ''
  }
  if (approvalsReviewer && autoReviewers.has(approvalsReviewer)) {
    return 'auto'
  }
  if (!approvalPolicy || askPolicies.has(approvalPolicy)) {
    return 'ask'
  }
  return ''
}

export const getCurrentAccessMode = (
  state: Readonly<AccessSelection>,
): AccessModeId | '' =>
  findAccessMode(state.selectedAccess)?.id ||
  getConfiguredAccessMode(state.settings)

export const getAccessLabel = (state: Readonly<AccessSelection>): string => {
  const mode = findAccessMode(getCurrentAccessMode(state))
  if (mode) {
    return mode.label
  }
  if (!state.settings) {
    return ''
  }
  const { sandboxMode } = state.settings
  return (sandboxMode && sandboxLabels[sandboxMode]) || 'Default access'
}

export const getAccessMenuItems = (
  state: Readonly<AccessSelection>,
): readonly AccessMenuItem[] => {
  const current = getCurrentAccessMode(state)
  return accessModes.map((mode) => ({ ...mode, checked: mode.id === current }))
}

/**
The index of the item that the access menu highlights when it opens: the
current mode, otherwise the first mode.
*/
export const getInitialAccessIndex = (
  state: Readonly<AccessSelection>,
): number =>
  Math.max(
    0,
    accessModes.findIndex((mode) => mode.id === getCurrentAccessMode(state)),
  )

export const getAccessMenuSelectedIndex = (
  state: Readonly<AccessMenuSelection>,
): number => {
  const { selectedIndex } = state.accessMenu
  return Math.min(Math.max(0, selectedIndex), accessModes.length - 1)
}

export const moveAccessSelection = (
  state: Readonly<AccessMenuSelection>,
  delta: number,
): number => {
  const count = accessModes.length
  return (getAccessMenuSelectedIndex(state) + delta + count) % count
}

export const getSelectedAccessModeId = (
  state: Readonly<AccessMenuSelection>,
): AccessModeId => accessModes[getAccessMenuSelectedIndex(state)]?.id || 'ask'

/**
The app-server settings for a new chat. They are only sent when an access mode
was chosen in the picker, otherwise the Codex configuration applies.
*/
export const getAccessSessionOptions = (
  state: Readonly<AccessSelection>,
): Readonly<{
  approvalPolicy?: string
  approvalsReviewer?: string
  sandbox?: string
}> => {
  const mode = findAccessMode(state.selectedAccess)
  if (!mode) {
    return {}
  }
  return {
    approvalPolicy: mode.approvalPolicy,
    approvalsReviewer: mode.approvalsReviewer,
    sandbox: mode.sandbox,
  }
}
