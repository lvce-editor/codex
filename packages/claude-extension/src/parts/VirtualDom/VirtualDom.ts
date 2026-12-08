import {
  text,
  VirtualDomElements,
  type VirtualDomNode,
} from '@lvce-editor/virtual-dom-worker'

export interface TreeNode {
  readonly children: readonly TreeNode[]
  readonly node: VirtualDomNode
}

export const textNode = (value: string): TreeNode => ({
  children: [],
  node: text(value),
})

export const element = (
  type: number,
  className: string,
  children: readonly TreeNode[],
  properties: Readonly<Record<string, unknown>> = {},
): TreeNode => ({
  children,
  node: { className, ...properties, childCount: children.length, type },
})

export const div = (
  className: string,
  children: readonly TreeNode[],
  properties: Readonly<Record<string, unknown>> = {},
): TreeNode => element(VirtualDomElements.Div, className, children, properties)

export const span = (className: string, value: string): TreeNode =>
  element(VirtualDomElements.Span, className, [textNode(value)])

export const paragraph = (className: string, value: string): TreeNode =>
  element(VirtualDomElements.P, className, [textNode(value)])

export const flatten = (tree: TreeNode): readonly VirtualDomNode[] => [
  tree.node,
  ...tree.children.flatMap(flatten),
]
