import type { PendingPermission, PermissionDecision } from '../ClaudeTypes/ClaudeTypes.ts'

export type PermissionOptionId = 'allow' | 'allowAll' | 'deny'

/**
A choice of the card that asks for the permission of an edit.
*/
export interface PermissionOption {
  readonly decision: PermissionDecision
  // The key that chooses it, such as 1.
  readonly hint: string
  readonly id: PermissionOptionId
  readonly label: string
}

/**
The choices of the "Make this edit?" card of the Claude Code VS Code extension.
Escape chooses No.
*/
export const permissionOptions: readonly PermissionOption[] = [
  { decision: 'allow', hint: '1', id: 'allow', label: 'Yes' },
  { decision: 'allowAll', hint: '2', id: 'allowAll', label: 'Yes, allow all edits this session' },
  { decision: 'deny', hint: '3', id: 'deny', label: 'No' },
]

/**
The tool call that Claude waits for the permission of, with the choice being
made.
*/
export interface PermissionCardState {
  // The highlighted choice for the arrow keys, an index of permissionOptions.
  readonly focusIndex: number
  readonly pending: PendingPermission
  readonly runId: string
  // Whether the decision is being sent.
  readonly submitting: boolean
}

// Forward and backward slashes separate the folders of a path.
const pathSeparatorPattern = /[\\/]/

export const permissionCardSelector = '.ClaudePermission'

export const permissionCardLabel = 'Permission for the edit'

export const createPermissionCard = (runId: string, pending: Readonly<PendingPermission>): PermissionCardState => ({
  focusIndex: 0,
  pending,
  runId,
  submitting: false,
})

/**
The title of the card, such as "Make this edit to math.js?".
*/
export const getPermissionTitle = (filePath: string): string => {
  const name = filePath.split(pathSeparatorPattern).pop() || ''
  return name ? `Make this edit to ${name}?` : 'Make this edit?'
}

export const getPermissionOptionElementId = (id: PermissionOptionId): string => `ClaudePermissionOption-${id}`

export const findPermissionOption = (id: string): PermissionOption | undefined => permissionOptions.find((option) => option.id === id)
