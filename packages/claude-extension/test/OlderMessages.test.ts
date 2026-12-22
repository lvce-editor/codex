import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import {
  getFirstShownEntry,
  getInitialFirstShownEntry,
  getOlderFirstShownEntry,
  olderMessagesPageSize,
  showOlderMessagesLabel,
  showOlderMessagesName,
} from '../src/parts/OlderMessages/OlderMessages.ts'
import { render } from '../src/parts/Render/Render.ts'

const createEntry = (index: number, createdAt?: number): ClaudeEntry => ({
  blocks: [{ text: `Answer ${index}`, type: 'text' }],
  ...(createdAt !== undefined && { createdAt }),
  error: '',
  errorDetail: '',
  errorKind: '',
  id: `run-${index}`,
  output: '',
  prompt: `Question ${index}`,
  rateLimit: null,
  status: 'completed',
})

const createEntries = (count: number, createdAt?: number): readonly ClaudeEntry[] =>
  Array.from({ length: count }, (_, index) => createEntry(index + 1, createdAt))

const createState = (entries: readonly ClaudeEntry[], firstShownEntry: number): ClaudeViewState => ({
  ...createInitialState(),
  entries,
  firstShownEntry,
})

const getTexts = (state: Readonly<ClaudeViewState>, className: string): readonly string[] => {
  const nodes = render(state)
  const texts: string[] = []
  for (const [index, node] of nodes.entries()) {
    if (typeof node.className !== 'string' || !node.className.split(' ').includes(className)) {
      continue
    }
    const text = nodes.at(index + 1)
    texts.push(typeof text?.text === 'string' ? text.text : '')
  }
  return texts
}

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

test('a chat opens with its latest turns', () => {
  expect(getInitialFirstShownEntry(0)).toBe(0)
  expect(getInitialFirstShownEntry(olderMessagesPageSize)).toBe(0)
  expect(getInitialFirstShownEntry(olderMessagesPageSize + 5)).toBe(5)
})

test('new turns are shown without hiding shown turns', () => {
  expect(getFirstShownEntry(olderMessagesPageSize + 10, 5)).toBe(5)
  expect(getFirstShownEntry(olderMessagesPageSize + 100, 0)).toBe(0)
})

test('the latest turns stay shown when turns are removed', () => {
  expect(getFirstShownEntry(olderMessagesPageSize + 2, 30)).toBe(2)
  expect(getFirstShownEntry(3, 30)).toBe(0)
})

test('show older messages shows a page of turns more', () => {
  expect(getOlderFirstShownEntry(100, 80)).toBe(80 - olderMessagesPageSize)
  expect(getOlderFirstShownEntry(100, 5)).toBe(0)
  expect(getOlderFirstShownEntry(100, 0)).toBe(0)
})

test('renders all turns of a short chat without the button', () => {
  const state = createState(createEntries(3), 0)
  expect(findByClass(state, 'ClaudeShowOlderMessages')).toHaveLength(0)
  expect(getTexts(state, 'ClaudeUserMessageText')).toStrictEqual(['Question 1', 'Question 2', 'Question 3'])
})

test('renders the latest turns of a long chat below the Show older messages button', () => {
  const entries = createEntries(olderMessagesPageSize + 2)
  const state = createState(entries, getInitialFirstShownEntry(entries.length))
  const [button] = findByClass(state, 'ClaudeShowOlderMessages')
  expect(button).toStrictEqual(expect.objectContaining({ name: showOlderMessagesName, onClick: 'handleClick', title: showOlderMessagesLabel }))
  expect(getTexts(state, 'ClaudeShowOlderMessages')).toStrictEqual([showOlderMessagesLabel])
  const prompts = getTexts(state, 'ClaudeUserMessageText')
  expect(prompts).toHaveLength(olderMessagesPageSize)
  expect(prompts[0]).toBe('Question 3')
  expect(prompts.at(-1)).toBe(`Question ${olderMessagesPageSize + 2}`)
})

test('the button is the first element of the transcript', () => {
  const entries = createEntries(olderMessagesPageSize + 1)
  const nodes = render(createState(entries, 1))
  const transcript = nodes.findIndex((node) => typeof node.className === 'string' && node.className.split(' ').includes('ClaudeTranscript'))
  expect(nodes[transcript + 1]).toStrictEqual(expect.objectContaining({ className: 'ClaudeShowOlderMessagesRow' }))
})

test('renders no button once all turns are shown', () => {
  const state = createState(createEntries(olderMessagesPageSize + 2), 0)
  expect(findByClass(state, 'ClaudeShowOlderMessages')).toHaveLength(0)
  expect(getTexts(state, 'ClaudeUserMessageText')).toHaveLength(olderMessagesPageSize + 2)
})

test('the first shown turn has its date line', () => {
  const sameDay = new Date(2026, 11, 19, 10, 0).getTime()
  const state = createState(createEntries(olderMessagesPageSize + 2, sameDay), 2)
  expect(findByClass(state, 'ClaudeDateSeparator')).toHaveLength(1)
})
