import { expect, test } from '@jest/globals'
import type { QueuedPrompt } from '../src/parts/QueuedPrompts/QueuedPrompts.ts'
import { enqueuePrompt, getReturnedComposerState, shouldRunQueueAfter, withoutQueuedPromptAt } from '../src/parts/QueuedPrompts/QueuedPrompts.ts'

test('enqueuePrompt appends trimmed prompts in order and copies their attachments', () => {
  const attachments = ['src/a.ts']
  let queue: readonly QueuedPrompt[] = []
  queue = enqueuePrompt(queue, '  First  ', attachments)
  queue = enqueuePrompt(queue, 'Second', [])

  expect(queue).toStrictEqual([
    { attachments: ['src/a.ts'], prompt: 'First' },
    { attachments: [], prompt: 'Second' },
  ])
  attachments.push('src/b.ts')
  expect(queue[0].attachments).toStrictEqual(['src/a.ts'])
})

test('enqueuePrompt ignores a blank prompt and returns the same queue', () => {
  const queue: readonly QueuedPrompt[] = [{ attachments: [], prompt: 'First' }]

  expect(enqueuePrompt(queue, ' '.repeat(3), [])).toBe(queue)
})

test('withoutQueuedPromptAt removes only the prompt at the index', () => {
  const queue: readonly QueuedPrompt[] = [
    { attachments: [], prompt: 'First' },
    { attachments: [], prompt: 'Second' },
  ]

  expect(withoutQueuedPromptAt(queue, 0)).toStrictEqual([{ attachments: [], prompt: 'Second' }])
  expect(withoutQueuedPromptAt(queue, 5)).toStrictEqual(queue)
})

test('the queue runs after a completed or failed run, but not after a stopped one', () => {
  expect(shouldRunQueueAfter('completed')).toBe(true)
  expect(shouldRunQueueAfter('failed')).toBe(true)
  expect(shouldRunQueueAfter('stopped')).toBe(false)
  expect(shouldRunQueueAfter('running')).toBe(false)
})

test('getReturnedComposerState joins the queued prompts and keeps each attachment once', () => {
  expect(getReturnedComposerState([])).toStrictEqual({ attachments: [], prompt: '' })
  expect(
    getReturnedComposerState([
      { attachments: ['src/a.ts'], prompt: 'First' },
      { attachments: ['src/a.ts', 'src/b.ts'], prompt: 'Second' },
    ]),
  ).toStrictEqual({ attachments: ['src/a.ts', 'src/b.ts'], prompt: 'First\n\nSecond' })
})
