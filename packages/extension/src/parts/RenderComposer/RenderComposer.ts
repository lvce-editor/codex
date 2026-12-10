// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getAccessLabel } from '../GetAccessLabel/GetAccessLabel.ts'
import { getModelLabel } from '../GetModelLabel/GetModelLabel.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderAccessMenu } from '../RenderAccessMenu/RenderAccessMenu.ts'
import { renderRateLimits } from '../RenderRateLimits/RenderRateLimits.ts'
import { renderSettingRow } from '../RenderSettingRow/RenderSettingRow.ts'
import { renderSlashMenu } from '../RenderSlashMenu/RenderSlashMenu.ts'
import { renderToolbar } from '../RenderToolbar/RenderToolbar.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const closeLabel = textNode('Close')

export const renderStatusPanelHeader = (): TreeNode =>
  div('CodexStatusPanelHeader', [
    span('CodexStatusPanelTitle', 'Status'),
    element(VirtualDomElements.Button, 'CodexStatusPanelClose', [closeLabel], {
      name: 'closeStatus',
      onClick: 'handleClick',
      title: 'Close status',
    }),
  ])

export const renderStatusPanel = (
  state: Readonly<CodexViewState>,
): TreeNode[] => {
  if (!state.statusPanel.visible) {
    return []
  }
  return [
    div(
      'CodexStatusPanel',
      [
        renderStatusPanelHeader(),
        ...renderSettingRow('Model:', getModelLabel(state)),
        ...renderSettingRow('Access:', getAccessLabel(state)),
        ...renderRateLimits(state),
      ],
      { ariaLabel: 'Codex status', role: 'region' },
    ),
  ]
}

export const renderContextStrip = (state: Readonly<CodexViewState>): TreeNode =>
  div('CodexComposerContext', [
    ...renderStatusPanel(state),
    div('CodexWorkLocally', [
      span('CodexWorkLocallyIcon', ''),
      span('CodexWorkLocallyLabel', 'Work locally'),
    ]),
  ])

export const renderComposer = (state: Readonly<CodexViewState>): TreeNode => {
  const accessMenu = renderAccessMenu(state)
  const menu = accessMenu.length > 0 ? accessMenu : renderSlashMenu(state)
  return div('CodexComposerArea', [
    ...(menu.length > 0 ? menu : [renderContextStrip(state)]),
    div('CodexComposerCard', [
      element(VirtualDomElements.TextArea, 'CodexComposerInput', [], {
        ariaLabel: 'Ask Codex to do anything',
        name: 'prompt',
        onBlur: 'handleBlur',
        onFocus: 'handleFocus',
        onInput: 'handleInput',
        placeholder: 'Do anything',
        value: state.prompt,
      }),
      ...(state.notice ? [paragraph('CodexComposerNotice', state.notice)] : []),
      renderToolbar(state),
    ]),
  ])
}
