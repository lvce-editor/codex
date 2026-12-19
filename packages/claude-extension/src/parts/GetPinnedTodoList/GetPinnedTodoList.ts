import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TodoList } from '../GetTodoList/GetTodoList.ts'
import { getTodoList, todoWriteToolName } from '../GetTodoList/GetTodoList.ts'

/**
The todos that stay pinned above the composer while Claude works: the latest
TodoWrite call of the running turn, which is the last entry. A call that failed
or whose input is still streaming or malformed is skipped, so the latest valid
list stays. When the turn has ended, nothing is pinned.
*/
export const getPinnedTodoList = (entries: readonly Readonly<ClaudeEntry>[]): TodoList | undefined => {
  const entry = entries.at(-1)
  if (!entry || entry.status !== 'running') {
    return undefined
  }
  for (let index = entry.blocks.length - 1; index >= 0; index--) {
    const block = entry.blocks[index]
    if (block.type !== 'tool' || block.name !== todoWriteToolName || block.status === 'error') {
      continue
    }
    const todoList = getTodoList(block.input)
    if (todoList) {
      return todoList
    }
  }
  return undefined
}
