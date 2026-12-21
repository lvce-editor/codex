import type { EditPosition, PendingPermission, PermissionDecision, PermissionSuggestion } from '../ClaudeTypes/ClaudeTypes.ts'

export type PermissionOptionId = 'allow' | 'allowAll' | 'allowAlways' | 'deny'

/**
A choice of the card that asks for the permission of a tool call.
*/
export interface PermissionOption {
  readonly decision: PermissionDecision
  // The hint shown at the right of the option, like the Esc hint of No, or
  // empty. The keys 1, 2 and 3 choose the options without showing a hint.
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
  { decision: 'allow', hint: '', id: 'allow', label: 'Yes' },
  { decision: 'allowAll', hint: '', id: 'allowAll', label: 'Yes, allow all edits and deletes this session' },
  { decision: 'deny', hint: 'Esc', id: 'deny', label: 'No' },
]

/**
Where "don't ask again" saves its rules, chosen in the scope menu of the card.
These are the destinations of the CLI, where localSettings is this project
(just you) and projectSettings is this project (shared).
*/
export type PermissionScope = 'localSettings' | 'projectSettings' | 'userSettings'

export interface PermissionScopeOption {
  readonly id: PermissionScope
  readonly label: string
}

/**
The scopes of the scope menu of "Yes, allow … for", in its order.
*/
export const permissionScopes: readonly PermissionScopeOption[] = [
  { id: 'localSettings', label: 'this project (just you)' },
  { id: 'projectSettings', label: 'this project (shared)' },
  { id: 'userSettings', label: 'all projects' },
]

export const isPermissionScope = (value: string): value is PermissionScope => permissionScopes.some((scope) => scope.id === value)

export const getPermissionScopeLabel = (scope: PermissionScope): string => permissionScopes.find((item) => item.id === scope)?.label || ''

/**
The scope that the card starts with: the destination that the CLI suggests when
it is one of the scopes of the menu, and this project (just you) otherwise.
*/
export const getDefaultPermissionScope = (suggestions: readonly PermissionSuggestion[]): PermissionScope => {
  const destination = suggestions[0]?.destination || ''
  return isPermissionScope(destination) ? destination : 'localSettings'
}

/**
The parts of "Yes, allow npm init * for" of "Yes, and don't ask again" for the
permission updates that the CLI suggests. The rule is shown in bold, and the
scope menu follows the suffix. Without rules, the rule is empty.
*/
export interface AllowAlwaysText {
  readonly prefix: string
  readonly rule: string
  readonly suffix: string
}

export const getAllowAlwaysText = (suggestions: readonly PermissionSuggestion[]): AllowAlwaysText => {
  if (suggestions.length === 0) {
    return { prefix: '', rule: '', suffix: '' }
  }
  const rules = suggestions.flatMap((suggestion) => suggestion.rules.map((rule) => rule.ruleContent || rule.toolName))
  if (rules.length === 0) {
    return { prefix: "Yes, and don't ask again", rule: '', suffix: '' }
  }
  return { prefix: 'Yes, allow ', rule: rules.join(', '), suffix: ' for' }
}

/**
The label of the always-allow option, such as "Yes, allow npm init * for" for
the rule `Bash(npm init *)`. Returns an empty string without suggestions.
*/
export const getAllowAlwaysLabel = (suggestions: readonly PermissionSuggestion[]): string => {
  const { prefix, rule, suffix } = getAllowAlwaysText(suggestions)
  return prefix ? `${prefix}${rule}${suffix}` : ''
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
  const options: PermissionOption[] = [{ decision: 'allow', hint: '', id: 'allow', label: 'Yes' }]
  if (allowAlwaysLabel) {
    options.push({ decision: 'allowAlways', hint: '', id: 'allowAlways', label: allowAlwaysLabel })
  }
  options.push({ decision: 'deny', hint: 'Esc', id: 'deny', label: 'No' })
  return options
}

/**
The tool call that Claude waits for the permission of, with the choice being
made and what the user tells Claude to do instead.
*/
export interface PermissionCardState {
  // Whether the diff of an edit is hidden. The choices stay usable.
  readonly collapsed: boolean
  // Where the edit lies in its file, once the file has been read. Missing when
  // the file cannot be read, so the diff has no line numbers.
  readonly editPosition?: EditPosition
  // The text of "Tell Claude what to do instead".
  readonly feedback: string
  // Whether the feedback field has the focus.
  readonly feedbackFocused: boolean
  // The highlighted choice for the arrow keys, an index of the options.
  readonly focusIndex: number
  readonly pending: PendingPermission
  readonly runId: string
  // The scope that "Yes, allow … for" saves its rules to.
  readonly scope: PermissionScope
  // Whether the scope menu is open.
  readonly scopeMenuOpen: boolean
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

// The name of the chevron of the diff. Clicks on it are routed with the options
// of the card, by their prefix.
export const permissionDiffToggleName = 'permissionDiff:toggle'

/**
The label of the button that collapses or expands the diff of an edit, which
names the action that it takes.
*/
export const getPermissionDiffToggleLabel = (collapsed: boolean): string => (collapsed ? 'Show the diff' : 'Hide the diff')

export const createPermissionCard = (runId: string, pending: Readonly<PendingPermission>): PermissionCardState => ({
  collapsed: false,
  feedback: '',
  feedbackFocused: false,
  focusIndex: 0,
  pending,
  runId,
  scope: getDefaultPermissionScope(pending.suggestions),
  scopeMenuOpen: false,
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
