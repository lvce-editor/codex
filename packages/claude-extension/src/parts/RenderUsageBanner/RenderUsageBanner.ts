import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { UsageBanner } from '../GetUsageBanner/GetUsageBanner.ts'
import type { NoticeAction } from '../Notices/Notices.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { span } from '../Span/Span.ts'

const nonBreakingSpace = '\u{A0}'

const separator = (): TreeNode => span('ClaudeUsageWarningSeparator', `${nonBreakingSpace}· `)

const actionButton = (action: Readonly<NoticeAction>): TreeNode => button(action.name, action.label, 'ClaudeUsageWarningAction')

/**
Like the Claude Code VS Code extension, the message and its links flow as one
wrapping line in a banner attached to the top of the composer. The usage
limit reuses the style of the warning.
*/
export const renderUsageBanner = (banner: Readonly<UsageBanner>): TreeNode => {
  const last = banner.actions.at(-1)
  const body = div('ClaudeUsageWarningBody', [
    span('ClaudeUsageWarningText', banner.message),
    ...(last ? [separator()] : []),
    // Keeps each separator after its link, instead of wrapping it onto the
    // next line on its own.
    ...banner.actions.slice(0, -1).map((action) => element(VirtualDomElements.Span, 'ClaudeUsageWarningNoWrap', [actionButton(action), separator()])),
    ...(last ? [actionButton(last)] : []),
  ])
  const className = banner.kind === 'limit' ? 'ClaudeUsageWarning ClaudeUsageLimit' : 'ClaudeUsageWarning'
  const label = banner.kind === 'limit' ? 'Dismiss usage limit' : 'Dismiss usage warning'
  return div(
    className,
    [body, iconButton('dismissUsageWarning', label, 'ClaudeUsageWarningDismiss')],
    banner.kind === 'limit' ? { role: 'alert' } : {},
  )
}
