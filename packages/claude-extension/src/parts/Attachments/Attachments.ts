// The add menu behind the + button of the composer, like in the Claude Code
// VS Code extension. Attached files are sent as @ mentions, which the Claude
// CLI reads into the prompt.

export type AddMenuItemId = 'attachFile' | 'mentionFile'

export interface AddMenuItem {
  readonly description: string
  readonly id: AddMenuItemId
  readonly label: string
}

export interface AddMenuState {
  // -1 while no item is highlighted.
  readonly selectedIndex: number
  readonly visible: boolean
}

export const addMenuTitle = 'Add context'

export const addMenuItems: readonly AddMenuItem[] = [
  { description: 'From your computer', id: 'attachFile', label: 'Attach file' },
  { description: 'From this project', id: 'mentionFile', label: 'Mention file' },
]

export const closedAddMenu: AddMenuState = { selectedIndex: -1, visible: false }

// Like the Claude Code VS Code extension, no item is highlighted until an
// arrow key is pressed.
export const openedAddMenu: AddMenuState = { selectedIndex: -1, visible: true }

export const whitespaceRegex = /\s/

export const trailingWhitespaceRegex = /\s$/
