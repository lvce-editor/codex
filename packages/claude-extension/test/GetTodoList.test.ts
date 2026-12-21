// cspell:ignore todos
import { expect, test } from '@jest/globals'
import { getTodoList } from '../src/parts/GetTodoList/GetTodoList.ts'

test('reads the todos with their status and counts the completed ones', () => {
  const input = JSON.stringify({
    todos: [
      { activeForm: 'Reading math.js', content: 'Read math.js', status: 'completed' },
      { activeForm: 'Adding multiply', content: 'Add multiply', status: 'in_progress' },
      { activeForm: 'Adding a test', content: 'Add a test', status: 'pending' },
    ],
  })

  expect(getTodoList(input)).toStrictEqual({
    completed: 1,
    items: [
      { content: 'Read math.js', status: 'completed' },
      { content: 'Add multiply', status: 'in_progress' },
      { content: 'Add a test', status: 'pending' },
    ],
  })
})

test('reads an empty todos list as an empty list', () => {
  expect(getTodoList(JSON.stringify({ todos: [] }))).toStrictEqual({ completed: 0, items: [] })
})

test('treats an unknown status as pending', () => {
  expect(getTodoList(JSON.stringify({ todos: [{ content: 'a', status: 'blocked' }, { content: 'b' }] }))).toStrictEqual({
    completed: 0,
    items: [
      { content: 'a', status: 'pending' },
      { content: 'b', status: 'pending' },
    ],
  })
})

test('skips malformed todos', () => {
  const input = JSON.stringify({
    todos: [null, 'a', { status: 'completed' }, { content: '', status: 'pending' }, { content: 'b', status: 'completed' }],
  })

  expect(getTodoList(input)).toStrictEqual({ completed: 1, items: [{ content: 'b', status: 'completed' }] })
})

test('returns undefined without a todos list', () => {
  expect(getTodoList(JSON.stringify({}))).toBeUndefined()
  expect(getTodoList(JSON.stringify({ todos: 'a' }))).toBeUndefined()
  expect(getTodoList(JSON.stringify({ todos: { content: 'a' } }))).toBeUndefined()
})

test('returns undefined when no todo is valid', () => {
  expect(getTodoList(JSON.stringify({ todos: [{ status: 'pending' }, 1] }))).toBeUndefined()
})

test('returns undefined while the input is still streaming', () => {
  expect(getTodoList('')).toBeUndefined()
  expect(getTodoList('{"todos": [{"content": "a"')).toBeUndefined()
})
