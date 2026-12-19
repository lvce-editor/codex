// cspell:ignore todos
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TodoList } from '../GetTodoList/GetTodoList.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { emptyTodosText, renderTodoItem, todoTitle } from '../RenderTodoCard/RenderTodoCard.ts'
import { span } from '../Span/Span.ts'

export const togglePinnedTodosName = 'togglePinnedTodos'

/**
The header of the pinned todos is a button that collapses or expands the
checklist below it. The header keeps the title and the count of the Update
todos checklist of the transcript.
*/
const renderPinnedTodosHeader = (todoList: Readonly<TodoList>, collapsed: boolean): TreeNode => {
  const { completed, items } = todoList
  const label = collapsed ? 'Expand todos' : 'Collapse todos'
  return element(
    VirtualDomElements.Button,
    'ClaudePinnedTodosHeader',
    [span('ClaudeTodoTitle', todoTitle), ...(completed > 0 ? [span('ClaudePinnedTodosCount', `${completed} of ${items.length} done`)] : [])],
    {
      ariaExpanded: !collapsed,
      ariaLabel: label,
      name: togglePinnedTodosName,
      onClick: 'handleClick',
      title: label,
    },
  )
}

/**
The latest todos of the running turn, pinned above the composer so that the
progress stays visible while the transcript scrolls. The list is hidden while
collapsed and the transcript keeps its own TodoWrite cards.
*/
export const renderPinnedTodoList = (todoList: Readonly<TodoList>, collapsed: boolean): TreeNode => {
  const { items } = todoList
  const header = renderPinnedTodosHeader(todoList, collapsed)
  if (collapsed) {
    return div('ClaudePinnedTodos ClaudePinnedTodosCollapsed', [header])
  }
  return div('ClaudePinnedTodos', [
    header,
    items.length > 0
      ? element(VirtualDomElements.Ul, 'ClaudeTodoList', items.map(renderTodoItem), { ariaLabel: 'Todos' })
      : paragraph('ClaudeTodoEmpty', emptyTodosText),
  ])
}
