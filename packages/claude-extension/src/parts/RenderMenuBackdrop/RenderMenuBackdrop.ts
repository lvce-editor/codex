import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeViewState } from '../Render/Render.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { isMenuOpen } from '../IsMenuOpen/IsMenuOpen.ts'

// The click name of the backdrop, which closes the open menus.
export const closeMenusName = 'closeMenus'

/**
A transparent layer that covers the view while a menu is open, so that a click
outside of the menu closes it. The composer and the message actions menu paint
above it, so their own clicks keep working. The layer exists only while a menu
is open, so the transcript scrolls as usual otherwise. The render places it
after the composer (see render), so that it does not move the prompt.
*/
export const renderMenuBackdrop = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!isMenuOpen(state)) {
    return []
  }
  return [element(VirtualDomElements.Div, 'ClaudeMenuBackdrop', [], { ariaHidden: true, name: closeMenusName, onClick: 'handleClick' })]
}
