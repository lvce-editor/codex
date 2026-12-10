// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { getCurrentAccessMode } from '../GetCurrentAccessMode/GetCurrentAccessMode.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderAccessButton = (
  state: Readonly<CodexViewState>,
  accessLabel: string,
): TreeNode => {
  const mode = getCurrentAccessMode(state)
  const className = [
    'CodexAccessLabel',
    ...(mode ? [`CodexAccessLabel-${mode}`] : []),
    ...(state.accessMenu.visible ? ['CodexAccessLabelActive'] : []),
  ].join(' ')
  return element(
    VirtualDomElements.Button,
    className,
    [textNode(accessLabel)],
    {
      ariaExpanded: state.accessMenu.visible,
      ariaHasPopup: 'menu',
      ariaLabel: `Access: ${accessLabel}`,
      name: 'toggleAccessMenu',
      onClick: 'handleClick',
      title: 'Choose how Codex actions are approved',
    },
  )
}
