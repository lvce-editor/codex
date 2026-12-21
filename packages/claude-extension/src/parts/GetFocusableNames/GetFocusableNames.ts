import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'

const focusableTypes: ReadonlySet<number> = new Set([VirtualDomElements.Button, VirtualDomElements.Input, VirtualDomElements.TextArea])

/**
Whether a node is a control that Tab moves the focus to: an enabled button or
text field with a name, by which the view finds it again.
*/
export const isFocusableNode = (node: Readonly<Record<string, unknown>>): boolean =>
  focusableTypes.has(node.type as number) && typeof node.name === 'string' && node.name !== '' && !node.disabled

/**
The names of the controls of a tree that Tab moves the focus to, in the order
of the document.
*/
export const getFocusableNames = (tree: Readonly<TreeNode>): readonly string[] => {
  const own = isFocusableNode(tree.node) ? [tree.node.name as string] : []
  return [...own, ...tree.children.flatMap(getFocusableNames)]
}
