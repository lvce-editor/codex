import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { FuzzyRange } from '../FuzzyMatch/FuzzyMatch.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
A span with the text, where the parts that match the typed query are in their
own spans with matchClassName, so that they can be shown in bold. The ranges
are in order and do not overlap. Without ranges the text is plain.
*/
export const renderMatchedText = (className: string, matchClassName: string, text: string, matches: readonly FuzzyRange[] | undefined): TreeNode => {
  if (!matches || matches.length === 0) {
    return span(className, text)
  }
  const children: TreeNode[] = []
  let position = 0
  for (const { end, start } of matches) {
    if (start > position) {
      children.push(textNode(text.slice(position, start)))
    }
    children.push(span(matchClassName, text.slice(start, end)))
    position = end
  }
  if (position < text.length) {
    children.push(textNode(text.slice(position)))
  }
  return element(VirtualDomElements.Span, className, children)
}
