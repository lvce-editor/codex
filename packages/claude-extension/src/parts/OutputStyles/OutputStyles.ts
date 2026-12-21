/**
The Output style menu of the / menu, like the one of the Claude Code VS Code
extension: the output styles that the Claude CLI reports, with the current one
checked.
*/
export interface OutputStyleMenuState {
  readonly selectedIndex: number
  readonly visible: boolean
}

export interface OutputStyleMenuItem {
  readonly checked: boolean
  // The label of the style, such as "Default" for the style "default".
  readonly label: string
  // The name of the style that the Claude CLI uses, such as "Explanatory".
  readonly name: string
}

export const closedOutputStyleMenu: OutputStyleMenuState = {
  selectedIndex: 0,
  visible: false,
}

// The output style of the Claude CLI when it reports none.
export const defaultOutputStyle = 'default'

export const outputStyleMenuTitle = 'Output style'

// The label of a style: the default style of the CLI is named in lower case,
// like the Claude Code VS Code extension labels it.
export const getOutputStyleLabel = (name: string): string => (name === defaultOutputStyle ? 'Default' : name)

export const outputStyleMenuContextKey = 'claude.outputStyleMenuFocus'

export const outputStyleMenuFocusSelector = '.ClaudeOutputStyleMenu'

// The names of the items of the menu start with this prefix, such as
// `outputStyle:Explanatory`.
export const outputStyleItemPrefix = 'outputStyle:'

export const getOutputStyleItemId = (index: number): string => `ClaudeOutputStyleItem-${index}`
