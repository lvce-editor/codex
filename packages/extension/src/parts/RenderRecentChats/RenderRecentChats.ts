/* eslint-disable unicorn/max-nested-calls */

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { RecentChatItem } from '../RecentChats/RecentChats.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getEmptyMessage } from '../GetEmptyMessage/GetEmptyMessage.ts'
import { getItemClassName } from '../GetItemClassName/GetItemClassName.ts'
import { getRecentChatItems } from '../GetRecentChatItems/GetRecentChatItems.ts'
import { getRecentChatsSelectedIndex } from '../GetRecentChatsSelectedIndex/GetRecentChatsSelectedIndex.ts'
import { isRecentChatsOpen } from '../IsRecentChatsOpen/IsRecentChatsOpen.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const recentChatsFilterName = 'recentChatsFilter'

export const searchLabel = 'Search recent chats'

export const renderSearch = (state: Readonly<CodexViewState>): TreeNode => {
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

export const renderItem = (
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

export const renderList = (state: Readonly<CodexViewState>): TreeNode => {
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
