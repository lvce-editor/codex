import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeViewState } from '../Render/Render.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { isSlashMenuOpen } from '../IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { slashButtonTitle } from '../SlashCommands/SlashCommands.ts'

/**
The / button of the composer, like the command menu button of the Claude Code
VS Code extension, between the + button and the Model button. It opens the /
menu as if a slash was typed, and keeps the text of the prompt.
*/
export const renderSlashButton = (state: Readonly<ClaudeViewState>): TreeNode => {
  const open = isSlashMenuOpen(state)
  return element(VirtualDomElements.Button, open ? 'ClaudeSlashButton ClaudeSlashButtonActive' : 'ClaudeSlashButton', [], {
    ariaExpanded: open,
    ariaHasPopup: 'listbox',
    ariaLabel: slashButtonTitle,
    name: 'toggleSlashMenu',
    onClick: 'handleClick',
    title: slashButtonTitle,
  })
}
