// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { Notice, NoticeAction } from '../Notices/Notices.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderNoticeSteps } from '../RenderNoticeSteps/RenderNoticeSteps.ts'
import { textNode } from '../TextNode/TextNode.ts'

const renderNoticeAction = (action: Readonly<NoticeAction>): TreeNode =>
  button(action.name, action.label, action.primary ? 'ClaudeButton ClaudeNoticeAction' : 'ClaudeButton ClaudeButtonSecondary ClaudeNoticeAction')

const renderNoticeActions = (notice: Readonly<Notice>): readonly TreeNode[] => {
  const actions = [...(notice.action ? [notice.action] : []), ...(notice.secondaryActions || [])]
  if (actions.length === 0 && !notice.link) {
    return []
  }
  return [
    div('ClaudeNoticeActions', [
      ...actions.map(renderNoticeAction),
      ...(notice.link ? [button(notice.link.name, notice.link.label, 'ClaudeNoticeLink')] : []),
    ]),
  ]
}

export const renderNotice = (notice: Readonly<Notice>): TreeNode =>
  div(
    `ClaudeNotice ClaudeNotice${notice.kind} ClaudeNotice-${notice.id}`,
    [
      element(VirtualDomElements.Strong, 'ClaudeNoticeTitle', [textNode(notice.title)]),
      paragraph('ClaudeNoticeMessage', notice.message),
      ...renderNoticeSteps('ClaudeNoticeSteps', notice.steps),
      ...(notice.detail ? [paragraph('ClaudeNoticeDetail', notice.detail)] : []),
      ...(notice.code ? [paragraph('ClaudeNoticeCode', `Error code: ${notice.code}`)] : []),
      ...renderNoticeActions(notice),
    ],
    { role: 'alert' },
  )
