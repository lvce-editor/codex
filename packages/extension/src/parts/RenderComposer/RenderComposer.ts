import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import {
  getAccessLabel,
  getModelLabel,
} from '../ComposerSettings/ComposerSettings.ts'
import { getRateLimitRows } from '../RateLimitDisplay/RateLimitDisplay.ts'
import {
  getSelectedIndex,
  getSlashMenuItems,
  type SlashMenuItem,
} from '../SlashCommands/SlashCommands.ts'
import {
  div,
  element,
  paragraph,
  span,
  textNode,
  type TreeNode,
} from '../VirtualDom/VirtualDom.ts'

const renderSlashItem = (
  item: Readonly<SlashMenuItem>,
  selected: boolean,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected ? 'CodexSlashItem CodexSlashItemSelected' : 'CodexSlashItem',
    [
      span(`CodexSlashIcon CodexSlashIcon-${item.icon}`, ''),
      span('CodexSlashLabel', item.label),
      span('CodexSlashDescription', item.description),
      ...(item.hasSubmenu ? [span('CodexSlashChevron', '›')] : []),
      ...(item.checked ? [span('CodexSlashCheck', '✓')] : []),
    ],
    {
      ariaSelected: selected,
      name: `slash:${item.id}`,
      onClick: 'handleClick',
      role: 'option',
      title: item.description
        ? `${item.label} — ${item.description}`
        : item.label,
    },
  )

export const renderSlashMenu = (
  state: Readonly<CodexViewState>,
): readonly TreeNode[] => {
  const items = getSlashMenuItems(state)
  if (items.length === 0) {
    return []
  }
  const selectedIndex = getSelectedIndex(state)
  return [
    div(
      'CodexSlashMenu',
      items.map((item, index) =>
        renderSlashItem(item, index === selectedIndex),
      ),
      { ariaLabel: 'Slash commands', role: 'listbox' },
    ),
  ]
}

const renderBarCell = (cell: string): TreeNode =>
  span(
    cell === '█'
      ? 'CodexRateLimitCell CodexRateLimitCellFilled'
      : 'CodexRateLimitCell',
    cell,
  )

const renderBar = (bar: string): TreeNode =>
  element(
    VirtualDomElements.Span,
    'CodexRateLimitBar',
    Array.from(bar, renderBarCell),
    {
      ariaHidden: true,
    },
  )

const renderRateLimits = (state: Readonly<CodexViewState>): TreeNode[] => {
  const { error, loading, rateLimits } = state.statusPanel
  if (loading) {
    return [paragraph('CodexStatusPanelMessage', 'Loading rate limits…')]
  }
  if (error) {
    return [
      paragraph(
        'CodexStatusPanelMessage CodexStatusPanelError',
        `Rate limits are unavailable: ${error}`,
      ),
    ]
  }
  const rows = rateLimits ? getRateLimitRows(rateLimits) : []
  if (rows.length === 0) {
    return [
      paragraph('CodexStatusPanelMessage', 'No rate limit data available.'),
    ]
  }
  return rows.map((row) =>
    div('CodexStatusPanelRow CodexRateLimitRow', [
      span('CodexRateLimitLabel', row.label),
      renderBar(row.bar),
      span('CodexRateLimitRemaining', row.remaining),
      span('CodexRateLimitReset', row.reset),
    ]),
  )
}

const renderSettingRow = (label: string, value: string): TreeNode[] =>
  value
    ? [
        div('CodexStatusPanelRow CodexStatusSettingRow', [
          span('CodexRateLimitLabel', label),
          span('CodexStatusSettingValue', value),
        ]),
      ]
    : []

const closeLabel = textNode('Close')

const renderStatusPanelHeader = (): TreeNode =>
  div('CodexStatusPanelHeader', [
    span('CodexStatusPanelTitle', 'Status'),
    element(VirtualDomElements.Button, 'CodexStatusPanelClose', [closeLabel], {
      name: 'closeStatus',
      onClick: 'handleClick',
      title: 'Close status',
    }),
  ])

const renderStatusPanel = (state: Readonly<CodexViewState>): TreeNode[] => {
  if (!state.statusPanel.visible) {
    return []
  }
  return [
    div(
      'CodexStatusPanel',
      [
        renderStatusPanelHeader(),
        ...renderSettingRow('Model:', getModelLabel(state)),
        ...renderSettingRow('Access:', getAccessLabel(state.settings)),
        ...renderRateLimits(state),
      ],
      { ariaLabel: 'Codex status', role: 'region' },
    ),
  ]
}

const renderContextStrip = (state: Readonly<CodexViewState>): TreeNode =>
  div('CodexComposerContext', [
    ...renderStatusPanel(state),
    div('CodexWorkLocally', [
      span('CodexWorkLocallyIcon', ''),
      span('CodexWorkLocallyLabel', 'Work locally'),
    ]),
  ])

const toolbarButton = (
  name: string,
  className: string,
  label: string,
  children: readonly TreeNode[],
): TreeNode =>
  element(VirtualDomElements.Button, className, children, {
    ariaLabel: label,
    name,
    onClick: 'handleClick',
    title: label,
  })

const renderToolbar = (state: Readonly<CodexViewState>): TreeNode => {
  const accessLabel = getAccessLabel(state.settings)
  const modelLabel = getModelLabel(state)
  return div('CodexComposerToolbar', [
    toolbarButton('openSlashMenu', 'CodexComposerAdd', 'Add commands', [
      span('CodexVisuallyHidden', 'Add commands'),
    ]),
    ...(accessLabel ? [span('CodexAccessLabel', accessLabel)] : []),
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

export const renderComposer = (state: Readonly<CodexViewState>): TreeNode => {
  const menu = renderSlashMenu(state)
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
