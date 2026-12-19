import { parseInput } from '../ParseInput/ParseInput.ts'

export type TodoStatus = 'completed' | 'in_progress' | 'pending'

export interface TodoItem {
  readonly content: string
  readonly status: TodoStatus
}

export interface TodoList {
  readonly completed: number
  readonly items: readonly TodoItem[]
}

export const todoWriteToolName = 'TodoWrite'

const todoStatuses: readonly string[] = ['completed', 'in_progress', 'pending']

const isTodoStatus = (value: unknown): value is TodoStatus => typeof value === 'string' && todoStatuses.includes(value)

const toTodoItem = (value: unknown): TodoItem | undefined => {
  if (!value || typeof value !== 'object') {
    return undefined
  }
  const { content, status } = value as Readonly<Record<string, unknown>>
  if (typeof content !== 'string' || !content) {
    return undefined
  }
  // An unknown status is shown as not started.
  return { content, status: isTodoStatus(status) ? status : 'pending' }
}

/**
Reads the todos of a TodoWrite tool call, like the Update todos checklist of
the Claude Code VS Code extension. An empty todos list gives an empty list.
Input without a todos list, a todos list without any valid todo, and input
that is still streaming give undefined, so the call is shown as a generic
tool card.
*/
export const getTodoList = (input: string): TodoList | undefined => {
  const { todos } = parseInput(input)
  if (!Array.isArray(todos)) {
    return undefined
  }
  const items = todos.map(toTodoItem).filter((item): item is TodoItem => item !== undefined)
  if (todos.length > 0 && items.length === 0) {
    return undefined
  }
  return { completed: items.filter((item) => item.status === 'completed').length, items }
}
