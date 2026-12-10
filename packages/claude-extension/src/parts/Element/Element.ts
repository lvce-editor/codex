import type { TreeNode } from '../VirtualDom/VirtualDom.ts'

export const element = (
  type: number,
  className: string,
  children: readonly TreeNode[],
  properties: Readonly<Record<string, unknown>> = {},
): TreeNode => ({
  children,
  node: { className, ...properties, childCount: children.length, type },
})
