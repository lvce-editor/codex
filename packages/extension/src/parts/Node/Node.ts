import type { TreeNode } from '../VirtualDom/VirtualDom.ts'

export const node = (
  type: number,
  properties: Readonly<Record<string, unknown>> = {},
  children: readonly TreeNode[] = [],
): TreeNode => ({
  children,
  node: { ...properties, childCount: children.length, type },
})
