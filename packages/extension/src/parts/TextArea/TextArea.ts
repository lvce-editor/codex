import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { node } from '../Node/Node.ts'

export const textArea = (
  name: string,
  value: string,
  placeholder: string,
): TreeNode =>
  node(VirtualDomElements.TextArea, {
    className: 'CodexTextArea',
    name,
    onInput: 'handleInput',
    placeholder,
    value,
  })
