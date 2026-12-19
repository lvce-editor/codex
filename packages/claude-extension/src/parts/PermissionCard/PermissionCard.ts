import type { PendingPermission, PermissionDecision, PermissionSuggestion } from '../ClaudeTypes/ClaudeTypes.ts'

export type PermissionOptionId = 'allow' | 'allowAll' | 'allowAlways' | 'deny'

/**
A choice of the card that asks for the permission of a tool call.
*/
export interface PermissionOption {
  readonly decision: PermissionDecision
  // The key that chooses it, such as 1.
  readonly hint: string
  readonly id: PermissionOptionId
  readonly label: string
}

/**
The tools that change files. Their card shows the change, and "Yes, allow all
edits this session" switches to accept edits mode.
*/
export const editTools: readonly string[] = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']

export const isEditPermission = (pending: Readonly<PendingPermission>): boolean => editTools.includes(pending.toolName)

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
Where the CLI saves a suggested permission update, in the words of the Claude
Code VS Code extension, such as "for this project (just you)" for the
.claude/settings.local.json file of the project.
*/
const destinationLabels: Readonly<Record<string, string>> = {
  localSettings: 'for this project (just you)',
  projectSettings: 'for this project',
  session: 'for this session',
  userSettings: 'for all projects',
}

/**
The label of "Yes, and don't ask again" for the permission updates that the
CLI suggests, such as "Yes, allow npm init * for this project (just you)" for
the rule `Bash(npm init *)` in the local settings. Returns an empty string
without suggestions.
*/
export const getAllowAlwaysLabel = (suggestions: readonly PermissionSuggestion[]): string => {
  if (suggestions.length === 0) {
    return ''
  }
  const rules = suggestions.flatMap((suggestion) => suggestion.rules.map((rule) => rule.ruleContent || rule.toolName))
  const destination = destinationLabels[suggestions[0]?.destination || ''] || ''
  const label = rules.length > 0 ? `Yes, allow ${rules.join(', ')}` : "Yes, and don't ask again"
  return destination ? `${label} ${destination}` : label
}

/**
The choices of the card for a tool call: an edit offers to allow all edits of
the session, like the "Make this edit?" card. Other tools, such as Bash, offer
to save the rule that the CLI suggests, like the "Allow this bash command?"
card, and only Yes and No without a suggestion.
*/
export const getPermissionOptions = (pending: Readonly<PendingPermission>): readonly PermissionOption[] => {
  if (isEditPermission(pending)) {
    return permissionOptions
  }
  const allowAlwaysLabel = getAllowAlwaysLabel(pending.suggestions)
  const options: PermissionOption[] = [{ decision: 'allow', hint: '1', id: 'allow', label: 'Yes' }]
  if (allowAlwaysLabel) {
    options.push({ decision: 'allowAlways', hint: '2', id: 'allowAlways', label: allowAlwaysLabel })
  }
  options.push({ decision: 'deny', hint: String(options.length + 1), id: 'deny', label: 'No' })
  return options
}

/**
The tool call that Claude waits for the permission of, with the choice being
made and what the user tells Claude to do instead.
*/
export interface PermissionCardState {
  // The text of "Tell Claude what to do instead".
  readonly feedback: string
  // Whether the feedback field has the focus.
  readonly feedbackFocused: boolean
  // The highlighted choice for the arrow keys, an index of the options.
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

export const toolPermissionCardLabel = 'Permission for the tool call'

export const permissionFeedbackName = 'permissionFeedback'

export const permissionFeedbackPlaceholder = 'Tell Claude what to do instead'

export const createPermissionCard = (runId: string, pending: Readonly<PendingPermission>): PermissionCardState => ({
  feedback: '',
  feedbackFocused: false,
  focusIndex: 0,
  pending,
  runId,
  submitting: false,
})

/**
The title of the card of an edit, such as "Make this edit to math.js?".
*/
export const getPermissionTitle = (filePath: string): string => {
  const name = filePath.split(pathSeparatorPattern).pop() || ''
  return name ? `Make this edit to ${name}?` : 'Make this edit?'
}

/**
The title of the card, such as "Allow this bash command?" for Bash.
*/
export const getPermissionCardTitle = (pending: Readonly<PendingPermission>): string => {
  if (isEditPermission(pending)) {
    return getPermissionTitle(pending.filePath)
  }
  switch (pending.toolName) {
    case 'Bash':
      return 'Allow this bash command?'
    case 'WebFetch':
      return 'Allow this fetch?'
    default:
      return `Allow ${pending.toolName}?`
  }
}

export const getPermissionCardLabel = (pending: Readonly<PendingPermission>): string =>
  isEditPermission(pending) ? permissionCardLabel : toolPermissionCardLabel

const getString = (input: Readonly<Record<string, unknown>>, key: string): string => {
  const value = input[key]
  return typeof value === 'string' ? value : ''
}

// The fields of a tool input that tell what a tool call works on, in order.
const detailKeys: readonly string[] = ['command', 'url', 'file_path', 'path', 'pattern', 'query']

/**
What a tool call that is not an edit works on, such as the command of Bash or
the URL of WebFetch, or an empty string.
*/
export const getPermissionDetail = (pending: Readonly<PendingPermission>): string => {
  for (const key of detailKeys) {
    const value = getString(pending.input, key)
    if (value) {
      return value
    }
  }
  return ''
}

/**
The description below the detail, such as the description of a Bash command,
unless it only repeats the detail, like the URL that the CLI describes WebFetch
with.
*/
export const getPermissionDescription = (pending: Readonly<PendingPermission>): string => {
  const description = pending.description.trim()
  return description === getPermissionDetail(pending).trim() ? '' : description
}

/**
What Escape does on the permission card. While "Tell Claude what to do instead"
has the focus, it clears the field and keeps the card open, so that typing
there never denies the tool call by accident. Otherwise it chooses No.
*/
export type PermissionCancelAction = 'clearFeedback' | 'deny'

export const getPermissionCancelAction = (card: Readonly<PermissionCardState>): PermissionCancelAction =>
  card.feedbackFocused ? 'clearFeedback' : 'deny'

export const getPermissionOptionElementId = (id: PermissionOptionId): string => `ClaudePermissionOption-${id}`

export const findPermissionOption = (pending: Readonly<PendingPermission>, id: string): PermissionOption | undefined =>
  getPermissionOptions(pending).find((option) => option.id === id)
