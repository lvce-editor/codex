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

export const sandboxLabels: Readonly<Record<string, string>> = {
  'read-only': 'Read only',
  'workspace-write': 'Workspace write',
}

export const autoReviewers = new Set(['auto_review', 'guardian_subagent'])

export const askPolicies = new Set(['on-request', 'untrusted'])
