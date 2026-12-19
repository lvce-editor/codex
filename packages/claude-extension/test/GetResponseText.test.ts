import { expect, test } from '@jest/globals'
import type { ClaudeEntry, OutputBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getResponseText } from '../src/parts/GetResponseText/GetResponseText.ts'

const createEntry = (blocks: readonly OutputBlock[], output = ''): ClaudeEntry => ({
  blocks,
  error: '',
  errorDetail: '',
  errorKind: '',
  id: 'entry-1',
  output,
  prompt: 'Hello',
  rateLimit: null,
  status: 'completed',
})

const toolBlock = (id: string, result: string, parentToolUseId?: string): OutputBlock => ({
  id,
  input: '{"command":"ls"}',
  name: 'Bash',
  ...(parentToolUseId && { parentToolUseId }),
  result,
  status: 'done',
  type: 'tool',
})

test('keeps the Markdown source of the answer', () => {
  const text = 'Use **bold** text:\n\n```js\nconst a = 1\n```'
  expect(getResponseText(createEntry([{ text, type: 'text' }]))).toBe(text)
})

test('joins the text around tool calls without the tool output', () => {
  const entry = createEntry([
    { text: 'Listing the files.', type: 'text' },
    toolBlock('tool-1', 'secret-tool-output.txt'),
    { text: 'There are **two** files.', type: 'text' },
  ])
  expect(getResponseText(entry)).toBe('Listing the files.\n\nThere are **two** files.')
})

test('leaves out the text of subagents', () => {
  const entry = createEntry([
    toolBlock('agent-1', 'Done'),
    { parentToolUseId: 'agent-1', text: 'Subagent text', type: 'text' },
    toolBlock('tool-2', 'nested', 'agent-1'),
    { text: 'Main answer', type: 'text' },
  ])
  expect(getResponseText(entry)).toBe('Main answer')
})

test('removes blank lines around text parts but keeps the indentation of their first line', () => {
  const entry = createEntry([
    { text: '\n\n    indented code\n\n', type: 'text' },
    { text: ' '.repeat(3), type: 'text' },
    { text: 'After\n', type: 'text' },
  ])
  expect(getResponseText(entry)).toBe('    indented code\n\nAfter')
})

test('returns an empty string for an answer with only tool calls', () => {
  const entry = createEntry([toolBlock('tool-1', 'output')])
  expect(getResponseText(entry)).toBe('')
})

test('uses the output of an entry without blocks', () => {
  expect(getResponseText(createEntry([], 'Saved *answer*\n'))).toBe('Saved *answer*')
  expect(getResponseText(createEntry([], ''))).toBe('')
})
