import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The banner of a CLI process that exited with an error: its exit code, the end
of its stderr when there is any, and actions to show the logs or dismiss it.
*/
export const renderExitErrorBanner = (entry: Readonly<ClaudeEntry>): TreeNode =>
  div('ClaudeErrorBanner', [
    paragraph('ClaudeErrorMessage', entry.error),
    ...(entry.errorDetail ? [element(VirtualDomElements.Pre, 'ClaudeErrorStderr', [textNode(entry.errorDetail)])] : []),
    div('ClaudeErrorBannerActions', [
      button(`showErrorLogs:${entry.id}`, 'Show logs', 'ClaudeErrorBannerAction'),
      button(`dismissError:${entry.id}`, 'Dismiss', 'ClaudeErrorBannerDismiss'),
    ]),
  ])
