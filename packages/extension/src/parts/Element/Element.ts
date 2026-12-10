import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { node } from '../Node/Node.ts'

export const element = (
  type: number,
  className: string,
  children: readonly TreeNode[],
  properties: Readonly<Record<string, unknown>> = {},
): TreeNode => node(type, { className, ...properties }, children)
