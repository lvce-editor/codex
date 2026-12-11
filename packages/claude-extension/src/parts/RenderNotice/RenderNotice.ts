// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { Notice } from '../Notices/Notices.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderNoticeSteps } from '../RenderNoticeSteps/RenderNoticeSteps.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderNotice = (notice: Readonly<Notice>): TreeNode =>
  div(
    `ClaudeNotice ClaudeNotice${notice.kind} ClaudeNotice-${notice.id}`,
    [
      element(VirtualDomElements.Strong, 'ClaudeNoticeTitle', [
        textNode(notice.title),
      ]),
      paragraph('ClaudeNoticeMessage', notice.message),
      ...renderNoticeSteps('ClaudeNoticeSteps', notice.steps),
      ...(notice.detail
        ? [paragraph('ClaudeNoticeDetail', notice.detail)]
        : []),
      ...(notice.code
        ? [paragraph('ClaudeNoticeCode', `Error code: ${notice.code}`)]
        : []),
      ...(notice.action
        ? [
            button(
              notice.action.name,
              notice.action.label,
              'ClaudeButton ClaudeButtonSecondary ClaudeNoticeAction',
            ),
          ]
        : []),
    ],
    { role: 'alert' },
  )
