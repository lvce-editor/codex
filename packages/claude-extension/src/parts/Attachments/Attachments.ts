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

export const whitespaceRegex = /\s/

export const trailingWhitespaceRegex = /\s$/
