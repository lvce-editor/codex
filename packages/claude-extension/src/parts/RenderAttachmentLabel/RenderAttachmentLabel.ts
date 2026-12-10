// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { getFileName } from '../GetFileName/GetFileName.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderAttachmentLabel = (path: string): TreeNode =>
  element(
    VirtualDomElements.Span,
    'ClaudeAttachmentLabel',
    [textNode(getFileName(path))],
    { title: path },
  )
