import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { node } from '../Node/Node.ts'

export const input = (
  name: string,
  value: string,
  placeholder: string,
): TreeNode =>
  node(VirtualDomElements.Input, {
    className: 'CodexInput',
    name,
    onInput: 'handleInput',
    placeholder,
    value,
  })
