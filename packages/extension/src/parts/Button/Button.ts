import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { node } from '../Node/Node.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const button = (
  name: string,
  label: string,
  className = 'CodexButton',
): TreeNode =>
  node(VirtualDomElements.Button, { className, name, onClick: 'handleClick' }, [
    textNode(label),
  ])
