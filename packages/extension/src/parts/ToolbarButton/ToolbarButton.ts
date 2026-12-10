// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'

export const toolbarButton = (
  name: string,
  className: string,
  label: string,
  children: readonly TreeNode[],
): TreeNode =>
  element(VirtualDomElements.Button, className, children, {
    ariaLabel: label,
    name,
    onClick: 'handleClick',
    title: label,
  })
