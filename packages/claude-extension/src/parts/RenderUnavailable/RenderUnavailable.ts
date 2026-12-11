import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { Notice } from '../Notices/Notices.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderNoticeSteps } from '../RenderNoticeSteps/RenderNoticeSteps.ts'
import { renderUnavailableDetails } from '../RenderUnavailableDetails/RenderUnavailableDetails.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
Fills the empty transcript when Claude Code cannot be used at all, instead of
the welcome text, which would suggest that a prompt could work.
*/
export const renderUnavailable = (notice: Readonly<Notice>): TreeNode =>
  div(
    `ClaudeUnavailable ClaudeUnavailable-${notice.id}`,
    [
      div('ClaudeUnavailableIcon', [], { ariaHidden: true }),
      element(VirtualDomElements.H3, 'ClaudeUnavailableTitle', [
        textNode(notice.title),
      ]),
      paragraph('ClaudeUnavailableMessage', notice.message),
      ...renderNoticeSteps('ClaudeUnavailableSteps', notice.steps),
      ...(notice.action
        ? [
            button(
              notice.action.name,
              notice.action.label,
              'ClaudeButton ClaudeUnavailableAction',
            ),
          ]
        : []),
      ...renderUnavailableDetails(notice),
    ],
    { role: 'alert' },
  )
