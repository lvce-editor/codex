import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MessageMenuState } from '../MessageActions/MessageActions.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getMessageActionItemId } from '../GetMessageActionItemId/GetMessageActionItemId.ts'
import { getPromptElementId } from '../GetPromptElementId/GetPromptElementId.ts'
import { isLongPrompt } from '../IsLongPrompt/IsLongPrompt.ts'
import { isMessageActionEnabled } from '../IsMessageActionEnabled/IsMessageActionEnabled.ts'
import { messageActions, messageActionsTitle, noMessageActionSelected } from '../MessageActions/MessageActions.ts'
import { getMessageMenuSelectedIndex } from '../MoveMessageMenuSelection/MoveMessageMenuSelection.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const getToggleUserMessageName = (entryId: string): string => `toggleUserMessage:${entryId}`

/**
The button under a long prompt that clamps it or shows all of it.
*/
const renderUserMessageToggle = (entryId: string, expanded: boolean): TreeNode =>
  element(VirtualDomElements.Button, 'ClaudeUserMessageToggle', [textNode(expanded ? 'Show less' : 'Show more')], {
    ariaExpanded: expanded,
    ariaLabel: expanded ? 'Collapse message' : 'Expand message',
    name: getToggleUserMessageName(entryId),
    onClick: 'handleClick',
    title: expanded ? 'Collapse message' : 'Expand message',
  })

const renderMessageActionsSeparator = (): TreeNode => div('ClaudeMessageActionsSeparator', [], { role: 'separator' })

export const renderMessageActionsMenu = (entries: readonly ClaudeEntry[], index: number, selectedIndex: number, busy: boolean): TreeNode => {
  const selected = getMessageMenuSelectedIndex(selectedIndex)
  const entryId = entries[index]?.id || ''
  return div(
    'ClaudeMenu ClaudeMessageActionsMenu',
    messageActions.flatMap((action, actionIndex) => {
      const enabled = isMessageActionEnabled(action.id, entries, index, busy)
      const className = [
        'ClaudeMenuItem',
        'ClaudeMessageActionsItem',
        ...(actionIndex === selected ? ['ClaudeMenuItemSelected', 'ClaudeMessageActionsItemSelected'] : []),
        ...(enabled ? [] : ['ClaudeMessageActionsItemDisabled']),
      ].join(' ')
      const item = element(VirtualDomElements.Button, className, [span('ClaudeMessageActionsItemLabel', action.label)], {
        ariaDisabled: !enabled,
        id: getMessageActionItemId(action.id),
        name: `messageAction:${action.id}:${entryId}`,
        onClick: 'handleClick',
        role: 'menuitem',
        tabIndex: -1,
        title: action.label,
      })
      return action.separatorBefore ? [renderMessageActionsSeparator(), item] : [item]
    }),
    {
      ariaActivedescendant: selected === noMessageActionSelected ? '' : getMessageActionItemId(messageActions[selected].id),
      ariaLabel: messageActionsTitle,
      role: 'menu',
      tabIndex: 0,
    },
  )
}

/**
The prompt of a turn with its message actions button. The button sits left
of the prompt, like in the Claude Code VS Code extension, and the menu of the
button opens below the prompt's top edge. A long prompt is clamped to its
first lines until the user expands it with its toggle; expandedUserMessages
holds the ids of the expanded prompts. Go to Previous Prompt and Go to Next
Prompt focus the prompt, and its focus event tells the view where its turn is,
see handlePromptFocus. The prompt that they scrolled to the top is the current
one.
*/
export const renderUserMessage = (
  entries: readonly ClaudeEntry[],
  index: number,
  messageMenu: Readonly<MessageMenuState>,
  busy: boolean,
  expandedUserMessages: readonly string[] = [],
  current = false,
): TreeNode => {
  const entry = getItemAt(entries, index)
  const prompt = entry?.prompt || ''
  const entryId = entry?.id || ''
  const open = Boolean(entryId) && messageMenu.entryId === entryId
  const long = Boolean(entryId) && isLongPrompt(prompt)
  const expanded = long && expandedUserMessages.includes(entryId)
  const textClassName = long && !expanded ? 'ClaudeUserMessageText ClaudeUserMessageClamped' : 'ClaudeUserMessageText'
  return div(open ? 'ClaudeUserMessageRow ClaudeUserMessageMenuOpen' : 'ClaudeUserMessageRow', [
    element(VirtualDomElements.Button, open ? 'ClaudeMessageActionsButton ClaudeMessageActionsButtonActive' : 'ClaudeMessageActionsButton', [], {
      ariaExpanded: open,
      ariaHasPopup: 'menu',
      ariaLabel: messageActionsTitle,
      name: `messageActions:${entryId}`,
      onClick: 'handleClick',
      title: messageActionsTitle,
    }),
    div(
      'ClaudeUserMessage',
      [
        paragraph(textClassName, prompt),
        ...(long ? [renderUserMessageToggle(entryId, expanded)] : []),
        ...(open ? [renderMessageActionsMenu(entries, index, messageMenu.selectedIndex, busy)] : []),
      ],
      {
        ...(current && { ariaCurrent: 'true' }),
        id: getPromptElementId(index),
        onFocus: 'handlePromptFocus',
        tabIndex: -1,
      },
    ),
  ])
}
