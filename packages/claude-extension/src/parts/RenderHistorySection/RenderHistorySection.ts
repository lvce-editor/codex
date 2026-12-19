// cspell:ignore menuitemradio

import type { ChatHistorySection } from '../ChatHistory/ChatHistory.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { renderHistoryItem } from '../RenderHistoryItem/RenderHistoryItem.ts'
import { span } from '../Span/Span.ts'

export const renderHistorySection = (section: Readonly<ChatHistorySection>, selectedId = ''): TreeNode =>
  div('ClaudeHistorySection', [
    span('ClaudeHistorySectionTitle', section.title),
    ...section.items.map((item) => renderHistoryItem(item, item.id === selectedId)),
  ])
