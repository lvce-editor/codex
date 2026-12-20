// The message actions of a prompt, like the menu behind the rewind button of
// a user message in the Claude Code VS Code extension.

export type MessageActionId = 'fork' | 'forkAndRewind' | 'rewind'

export interface MessageAction {
  readonly id: MessageActionId
  readonly label: string
  // Draws a separator line above the action, like the menu of the Claude Code
  // VS Code extension, which separates forking from rewinding.
  readonly separatorBefore?: boolean
}

export const messageActionsTitle = 'Fork or rewind'

export const messageActions: readonly MessageAction[] = [
  { id: 'fork', label: 'Fork session from here' },
  { id: 'rewind', label: 'Rewind code to here', separatorBefore: true },
  { id: 'forkAndRewind', label: 'Fork session and rewind code' },
]

export interface MessageMenuState {
  // The turn whose menu is open, or an empty string when it is closed.
  readonly entryId: string
  // The highlighted action, or -1 when none is. A menu opens with nothing
  // highlighted, so Enter does nothing until the arrow keys choose an action.
  readonly selectedIndex: number
}

export const noMessageActionSelected = -1

export const closedMessageMenu: MessageMenuState = {
  entryId: '',
  selectedIndex: noMessageActionSelected,
}

/**
Where a forked chat continues: the session of the turn before the forked
prompt, up to the last assistant message of that turn.
*/
export interface ForkSource {
  readonly messageId: string
  readonly sessionId: string
}

export const isMessageActionId = (id: string): id is MessageActionId => messageActions.some((action) => action.id === id)
