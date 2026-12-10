// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getEmptyText } from '../GetEmptyText/GetEmptyText.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderEmpty = (cwd: string): TreeNode =>
  div('ClaudeEmpty', [
    element(VirtualDomElements.H3, 'ClaudeEmptyTitle', [
      textNode('Claude Code'),
    ]),
    paragraph('ClaudeEmptyText', getEmptyText(cwd)),
  ])
