import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { Notice } from '../Notices/Notices.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The technical reason and error code, apart from the explanation, for example
to search for or to mention in a bug report.
*/
export const renderUnavailableDetails = (
  notice: Readonly<Notice>,
): TreeNode[] => {
  if (!notice.detail && !notice.code) {
    return []
  }
  return [
    div('ClaudeUnavailableDetails', [
      span('ClaudeUnavailableDetailsTitle', 'Details'),
      ...(notice.detail
        ? [
            element(VirtualDomElements.Code, 'ClaudeUnavailableReason', [
              textNode(notice.detail),
            ]),
          ]
        : []),
      ...(notice.code
        ? [paragraph('ClaudeUnavailableCode', `Error code: ${notice.code}`)]
        : []),
    ]),
  ]
}
