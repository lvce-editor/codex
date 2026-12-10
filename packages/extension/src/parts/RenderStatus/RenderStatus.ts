import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexThread } from '../CodexTypes/CodexTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { getDisplayStatus } from '../GetDisplayStatus/GetDisplayStatus.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderStatus = (thread: Readonly<CodexThread>): TreeNode => {
  const status = getDisplayStatus(thread.status)
  return element(
    VirtualDomElements.Span,
    `CodexStatus CodexStatus${status.className}`,
    [textNode(status.label)],
    {
      ariaLabel: status.label,
      name: `status:${thread.id}`,
      role: 'status',
      title: status.label,
    },
  )
}
