/* eslint-disable unicorn/max-nested-calls */
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import {
  getEmptyMessage,
  getInProgressAnnouncement,
  getInProgressCount,
  getRecentChatItems,
  getRecentChatsSelectedIndex,
  getRecentChatsTriggerLabel,
  isRecentChatsOpen,
  type RecentChatItem,
} from '../RecentChats/RecentChats.ts'
import {
  div,
  element,
  span,
  textNode,
  type TreeNode,
} from '../VirtualDom/VirtualDom.ts'

export const recentChatsFilterName = 'recentChatsFilter'

const searchLabel = 'Search recent chats'

/**
The history button in the header, like the "Chat history" button of the Codex
VS Code extension. While chats are in progress it shows a progress indicator
instead of the history icon.
*/
export const renderRecentChatsButton = (
  state: Readonly<CodexViewState>,
): TreeNode => {
  const count = getInProgressCount(state)
  const open = isRecentChatsOpen(state)
  const className = [
    'CodexIconButton',
    'CodexRecentChatsButton',
    ...(count > 0 ? ['CodexRecentChatsButtonBusy'] : []),
    ...(open ? ['CodexIconButtonActive'] : []),
  ].join(' ')
  return element(
    VirtualDomElements.Button,
    className,
    [
      element(
        VirtualDomElements.Span,
        'CodexVisuallyHidden',
        [textNode(getInProgressAnnouncement(count))],
        { ariaAtomic: 'true', ariaLive: 'polite' },
      ),
    ],
    {
      ariaExpanded: open,
      ariaHasPopup: 'dialog',
      ariaLabel: getRecentChatsTriggerLabel(count),
      name: 'toggleRecentChats',
      onClick: 'handleClick',
      title: 'Chat history',
    },
  )
}

const renderSearch = (state: Readonly<CodexViewState>): TreeNode => {
  const { filter } = state.recentChats
  return div('CodexRecentChatsSearch', [
    element(VirtualDomElements.Span, 'CodexRecentChatsSearchIcon', [], {
      ariaHidden: true,
    }),
    element(VirtualDomElements.Input, 'CodexRecentChatsInput', [], {
      ariaLabel: searchLabel,
      autocomplete: 'off',
      inputType: 'search',
      name: recentChatsFilterName,
      onInput: 'handleInput',
      placeholder: searchLabel,
      spellcheck: false,
      value: filter,
    }),
    ...(filter.length > 0
      ? [
          element(
            VirtualDomElements.Button,
            'CodexRecentChatsClear',
            [span('CodexVisuallyHidden', 'Clear search')],
            {
              ariaLabel: 'Clear search',
              name: 'clearRecentChatsFilter',
              onClick: 'handleClick',
              title: 'Clear search',
            },
          ),
        ]
      : []),
  ])
}

const getItemClassName = (
  item: Readonly<RecentChatItem>,
  selected: boolean,
): string =>
  [
    'CodexRecentChatsItem',
    ...(selected ? ['CodexRecentChatsItemSelected'] : []),
    ...(item.current ? ['CodexRecentChatsItemCurrent'] : []),
  ].join(' ')

const renderItem = (
  item: Readonly<RecentChatItem>,
  selected: boolean,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    getItemClassName(item, selected),
    [
      span('CodexRecentChatsTitle', item.title),
      ...(item.inProgress
        ? [
            element(VirtualDomElements.Span, 'CodexRecentChatsProgress', [], {
              ariaLabel: 'In progress',
              role: 'img',
              title: 'In progress',
            }),
          ]
        : []),
      span('CodexRecentChatsTime', item.time),
    ],
    {
      ...(item.current && { ariaCurrent: 'page' }),
      ariaSelected: selected,
      name: `recentChat:${item.id}`,
      onClick: 'handleClick',
      role: 'option',
      title: item.cwd ? `${item.title} — ${item.cwd}` : item.title,
    },
  )

const renderList = (state: Readonly<CodexViewState>): TreeNode => {
  const items = getRecentChatItems(state, Date.now())
  if (items.length === 0) {
    return div('CodexRecentChatsList', [
      element(VirtualDomElements.P, 'CodexRecentChatsEmpty', [
        textNode(getEmptyMessage(state)),
      ]),
    ])
  }
  const selectedIndex = getRecentChatsSelectedIndex(state)
  return div(
    'CodexRecentChatsList',
    items.map((item, index) => renderItem(item, index === selectedIndex)),
    { ariaLabel: 'Recent chats', role: 'listbox' },
  )
}

export const renderRecentChats = (
  state: Readonly<CodexViewState>,
): readonly TreeNode[] => {
  if (!isRecentChatsOpen(state)) {
    return []
  }
  return [
    div('CodexRecentChatsOverlay', [
      div('CodexRecentChatsBackdrop', [], {
        ariaHidden: true,
        name: 'closeRecentChats',
        onClick: 'handleClick',
      }),
      div(
        'CodexRecentChats',
        [
          renderSearch(state),
          div('CodexRecentChatsDivider', [], { ariaHidden: true }),
          renderList(state),
        ],
        { ariaLabel: 'Recent chats', role: 'dialog' },
      ),
    ]),
  ]
}
