import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MessageMenuState } from '../MessageActions/MessageActions.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getMessageActionItemId } from '../GetMessageActionItemId/GetMessageActionItemId.ts'
import { isMessageActionEnabled } from '../IsMessageActionEnabled/IsMessageActionEnabled.ts'
import {
  messageActions,
  messageActionsTitle,
} from '../MessageActions/MessageActions.ts'
import { getMessageMenuSelectedIndex } from '../MoveMessageMenuSelection/MoveMessageMenuSelection.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'

export const renderMessageActionsMenu = (
  entries: readonly ClaudeEntry[],
  index: number,
  selectedIndex: number,
  busy: boolean,
): TreeNode => {
  const selected = getMessageMenuSelectedIndex(selectedIndex)
  const entryId = entries[index]?.id || ''
  return div(
    'ClaudeMessageActionsMenu',
    messageActions.map((action, actionIndex) => {
      const enabled = isMessageActionEnabled(action.id, entries, index, busy)
      const className = [
        'ClaudeMessageActionsItem',
        ...(actionIndex === selected
          ? ['ClaudeMessageActionsItemSelected']
          : []),
        ...(enabled ? [] : ['ClaudeMessageActionsItemDisabled']),
      ].join(' ')
      return element(
        VirtualDomElements.Button,
        className,
        [span('ClaudeMessageActionsItemLabel', action.label)],
        {
          ariaDisabled: !enabled,
          id: getMessageActionItemId(action.id),
          name: `messageAction:${action.id}:${entryId}`,
          onClick: 'handleClick',
          role: 'menuitem',
          tabIndex: -1,
          title: action.label,
        },
      )
    }),
    {
      ariaActivedescendant: getMessageActionItemId(
        messageActions[selected]?.id || 'fork',
      ),
      ariaLabel: messageActionsTitle,
      role: 'menu',
      tabIndex: 0,
    },
  )
}

/**
The prompt of a turn with its message actions button. The menu of the button
opens below it.
*/
export const renderUserMessage = (
  entries: readonly ClaudeEntry[],
  index: number,
  messageMenu: Readonly<MessageMenuState>,
  busy: boolean,
): TreeNode => {
  const entry = entries[index]
  const prompt = entry?.prompt || ''
  const entryId = entry?.id || ''
  const open = Boolean(entryId) && messageMenu.entryId === entryId
  return div(
    open ? 'ClaudeUserMessage ClaudeUserMessageMenuOpen' : 'ClaudeUserMessage',
    [
      paragraph('ClaudeUserMessageText', prompt),
      element(
        VirtualDomElements.Button,
        open
          ? 'ClaudeMessageActionsButton ClaudeMessageActionsButtonActive'
          : 'ClaudeMessageActionsButton',
        [],
        {
          ariaExpanded: open,
          ariaHasPopup: 'menu',
          ariaLabel: messageActionsTitle,
          name: `messageActions:${entryId}`,
          onClick: 'handleClick',
          title: messageActionsTitle,
        },
      ),
      ...(open
        ? [
            renderMessageActionsMenu(
              entries,
              index,
              messageMenu.selectedIndex,
              busy,
            ),
          ]
        : []),
    ],
  )
}
