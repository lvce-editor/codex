import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexThread } from '../CodexTypes/CodexTypes.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getTitle } from '../GetTitle/GetTitle.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { isActive } from '../IsActive/IsActive.ts'
import { renderRecentChatsButton } from '../RenderRecentChatsButton/RenderRecentChatsButton.ts'
import { renderStatus } from '../RenderStatus/RenderStatus.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The detail header is a single line: a back icon, the title truncated with an
ellipsis (the full title and working directory are in the tooltip), and the
status and stop controls.
*/
export const renderDetailHeader = (
  state: Readonly<CodexViewState>,
  thread: Readonly<CodexThread>,
): TreeNode => {
  const title = getTitle(thread)
  return element(VirtualDomElements.Header, 'CodexHeader CodexDetailHeader', [
    iconButton('back', 'Back', 'CodexBackButton'),
    element(
      VirtualDomElements.H2,
      'CodexTitle CodexDetailTitle',
      [textNode(title)],
      { title: `${title} — ${thread.cwd}` },
    ),
    div('CodexHeaderActions', [
      renderRecentChatsButton(state),
      renderStatus(thread),
      ...(isActive(thread.status)
        ? [
            button(
              `stop:${thread.id}`,
              state.stoppingThreadId ? 'Stopping…' : 'Stop',
              'CodexButton CodexButtonDanger CodexDetailStop',
            ),
          ]
        : []),
    ]),
  ])
}
