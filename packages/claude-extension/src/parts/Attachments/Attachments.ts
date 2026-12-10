// The add menu behind the + button of the composer, like in the Claude Code
// VS Code extension. Attached files are sent as @ mentions, which the Claude
// CLI reads into the prompt.

export type AddMenuItemId = 'attachFile' | 'mentionFile'

export interface AddMenuItem {
  readonly id: AddMenuItemId
  readonly label: string
}

export interface AddMenuState {
  readonly selectedIndex: number
  readonly visible: boolean
}

export const addMenuTitle = 'Add context'

export const addMenuItems: readonly AddMenuItem[] = [
  { id: 'attachFile', label: 'Attach file' },
  { id: 'mentionFile', label: 'Mention file' },
]

export const closedAddMenu: AddMenuState = { selectedIndex: 0, visible: false }

export const openedAddMenu: AddMenuState = { selectedIndex: 0, visible: true }

export const getAddMenuSelectedIndex = (selectedIndex: number): number =>
  Math.min(Math.max(0, selectedIndex), addMenuItems.length - 1)

export const moveAddMenuSelection = (
  selectedIndex: number,
  delta: number,
): number => {
  const count = addMenuItems.length
  return (getAddMenuSelectedIndex(selectedIndex) + delta + count) % count
}

export const getSelectedAddMenuItemId = (
  selectedIndex: number,
): AddMenuItemId =>
  addMenuItems[getAddMenuSelectedIndex(selectedIndex)]?.id || 'attachFile'

export const isAddMenuItemId = (id: string): id is AddMenuItemId =>
  addMenuItems.some((item) => item.id === id)

const whitespaceRegex = /\s/

/**
An @ mention of a workspace relative path. Paths with spaces are quoted, as
the Claude CLI expects.
*/
export const formatFileReference = (path: string): string =>
  whitespaceRegex.test(path) ? `@"${path}"` : `@${path}`

export const addAttachment = (
  attachments: readonly string[],
  path: string,
): readonly string[] =>
  !path || attachments.includes(path) ? attachments : [...attachments, path]

export const removeAttachment = (
  attachments: readonly string[],
  index: number,
): readonly string[] => attachments.filter((_, i) => i !== index)

/**
The text sent to the Claude CLI: the prompt followed by the attachments.
*/
export const getPromptWithAttachments = (
  prompt: string,
  attachments: readonly string[],
): string =>
  attachments.length > 0
    ? `${prompt}\n\n${attachments.map(formatFileReference).join(' ')}`
    : prompt

const trailingWhitespaceRegex = /\s$/

/**
Appends an @ mention of the file to the prompt.
*/
export const insertMention = (prompt: string, path: string): string => {
  const separator = !prompt || trailingWhitespaceRegex.test(prompt) ? '' : ' '
  return `${prompt}${separator}${formatFileReference(path)} `
}

export const getFileName = (path: string): string => {
  const trimmed = path.endsWith('/') ? path.slice(0, -1) : path
  return trimmed.slice(trimmed.lastIndexOf('/') + 1) || path
}
