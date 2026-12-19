// cspell:ignore todos
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TodoItem, TodoList, TodoStatus } from '../GetTodoList/GetTodoList.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'

export const todoTitle = 'Update todos'

export const emptyTodosText = 'No todos'

export const todoItemClasses: Readonly<Record<TodoStatus, string>> = {
  completed: 'ClaudeTodoItemCompleted',
  in_progress: 'ClaudeTodoItemInProgress',
  pending: 'ClaudeTodoItemPending',
}

// A read-only checkbox, like a task list item of a reply. The stylesheet draws
// the check mark of a completed todo and the marker of the current one.
export const renderTodoItem = (item: Readonly<TodoItem>): TreeNode =>
  element(VirtualDomElements.Li, `ClaudeTodoItem ${todoItemClasses[item.status]}`, [
    element(VirtualDomElements.Span, 'ClaudeTodoCheckbox', [], { ariaChecked: item.status === 'completed', role: 'checkbox' }),
    span('ClaudeTodoText', item.content),
  ])

/**
A TodoWrite call as the Update todos checklist of the Claude Code VS Code
extension: completed todos are struck through, the current todo is marked and
the header counts the completed todos once there are any. The result of the
call, which only says that the todos were modified, is not shown. The class
name holds the timeline and status classes of the tool card.
*/
export const renderTodoCard = (className: string, todoList: Readonly<TodoList>): TreeNode => {
  const { completed, items } = todoList
  return div(`${className} ClaudeTodoCall`, [
    div('ClaudeToolHeader', [
      span('ClaudeTodoTitle', todoTitle),
      ...(completed > 0 ? [span('ClaudeTodoCount', `${completed} of ${items.length} done`)] : []),
    ]),
    items.length > 0
      ? element(VirtualDomElements.Ul, 'ClaudeTodoList', items.map(renderTodoItem), { ariaLabel: 'Todos' })
      : paragraph('ClaudeTodoEmpty', emptyTodosText),
  ])
}
