import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'

export const flatten = (tree: TreeNode): readonly VirtualDomNode[] => [
  tree.node,
  ...tree.children.flatMap(flatten),
]
