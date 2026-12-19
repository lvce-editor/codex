// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ChatHistoryItem } from '../ChatHistory/ChatHistory.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getEmptyText } from '../GetEmptyText/GetEmptyText.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderRecentSession } from '../RenderRecentSession/RenderRecentSession.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The newest sessions below the welcome text, like the recent sessions of the
Claude Code VS Code extension. Hidden when there are none.
*/
const renderRecentSessions = (recentSessions: readonly ChatHistoryItem[]): readonly TreeNode[] =>
  recentSessions.length === 0
    ? []
    : [
        div(
          'ClaudeRecentSessions',
          [span('ClaudeRecentSessionsTitle', 'Recent sessions'), ...recentSessions.map((item) => renderRecentSession(item))],
          { ariaLabel: 'Recent sessions', role: 'group' },
        ),
      ]

export const renderEmpty = (cwd: string, recentSessions: readonly ChatHistoryItem[] = []): TreeNode =>
  div('ClaudeEmpty', [
    element(VirtualDomElements.H3, 'ClaudeEmptyTitle', [textNode('Claude Code')]),
    paragraph('ClaudeEmptyText', getEmptyText(cwd)),
    ...renderRecentSessions(recentSessions),
  ])
