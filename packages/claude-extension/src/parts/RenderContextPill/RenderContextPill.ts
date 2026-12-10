// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderContextPill = (folder: string, cwd: string): TreeNode => {
  const label = textNode(folder)
  return element(VirtualDomElements.Span, 'ClaudeContextPill', [label], {
    title: cwd,
  })
}
