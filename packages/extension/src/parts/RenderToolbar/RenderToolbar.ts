// cspell:ignore menuitemradio

import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getAccessLabel } from '../GetAccessLabel/GetAccessLabel.ts'
import { getModelLabel } from '../GetModelLabel/GetModelLabel.ts'
import { renderAccessButton } from '../RenderAccessButton/RenderAccessButton.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'
import { toolbarButton } from '../ToolbarButton/ToolbarButton.ts'

export const renderToolbar = (state: Readonly<CodexViewState>): TreeNode => {
  const accessLabel = getAccessLabel(state)
  const modelLabel = getModelLabel(state)
  return div('CodexComposerToolbar', [
    toolbarButton('openSlashMenu', 'CodexComposerAdd', 'Add commands', [
      span('CodexVisuallyHidden', 'Add commands'),
    ]),
    ...(accessLabel ? [renderAccessButton(state, accessLabel)] : []),
    div('CodexComposerToolbarSpacer', []),
    ...(modelLabel
      ? [
          toolbarButton('openModelMenu', 'CodexModelLabel', 'Choose model', [
            textNode(modelLabel),
          ]),
        ]
      : []),
    toolbarButton(
      'submitPrompt',
      state.starting
        ? 'CodexSendButton CodexSendButtonBusy'
        : 'CodexSendButton',
      state.starting ? 'Starting…' : 'Send',
      [span('CodexVisuallyHidden', state.starting ? 'Starting…' : 'Send')],
    ),
  ])
}
