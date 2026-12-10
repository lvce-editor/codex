import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'

export const div = (
  className: string,
  children: readonly TreeNode[],
  properties: Readonly<Record<string, unknown>> = {},
): TreeNode => element(VirtualDomElements.Div, className, children, properties)
