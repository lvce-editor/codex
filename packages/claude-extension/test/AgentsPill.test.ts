import { expect, test } from '@jest/globals'
import type { ClaudeEntry, OutputBlock, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const agentBlock: ToolBlock = {
  id: 'agent-1',
  input: JSON.stringify({ description: 'Count lines in math.js', prompt: 'Count lines', subagent_type: 'general-purpose' }),
  name: 'Agent',
  result: 'Async agent launched successfully.',
  status: 'done',
  type: 'tool',
}

const entry = (status: ClaudeEntry['status'], backgroundAgentIds: readonly string[], blocks: readonly OutputBlock[] = []): ClaudeEntry => ({
  backgroundAgentIds,
  blocks,
  error: '',
  errorDetail: '',
  errorKind: '',
  id: 'run-1',
  output: '',
  prompt: 'Count lines',
  rateLimit: null,
  status,
})

const stateWith = (entries: readonly ClaudeEntry[]): ClaudeViewState => ({
  ...createInitialState(),
  entries,
})

test('shows the Agents pill in the composer footer while a background subagent runs', () => {
  const state = stateWith([entry('running', ['agent-1'])])
  const pills = findByClass(state, 'ClaudeAgentsPill')

  expect(pills).toHaveLength(1)
  expect(pills[0]).toStrictEqual(expect.objectContaining({ title: '1 background agent is running' }))
  // The label is the text of the pill; its dot comes from the stylesheet.
  expect(render(state).some((node) => node.text === 'Agents')).toBe(true)
})

test('titles the pill with the number of running background agents', () => {
  const pills = findByClass(stateWith([entry('running', ['agent-1', 'agent-2'])]), 'ClaudeAgentsPill')

  expect(pills[0]).toStrictEqual(expect.objectContaining({ title: '2 background agents are running' }))
})

const countPills = (entries: readonly ClaudeEntry[]): number => findByClass(stateWith(entries), 'ClaudeAgentsPill').length

test('hides the Agents pill when no background subagent runs', () => {
  expect(countPills([entry('running', [])])).toBe(0)
  expect(countPills([entry('completed', ['agent-1'])])).toBe(0)
  expect(countPills([])).toBe(0)
})

test('gives each Agent row an Open transcript button beside its header', () => {
  const state = stateWith([entry('completed', [], [agentBlock])])

  const buttons = findByClass(state, 'ClaudeAgentTranscriptButton')
  expect(buttons).toHaveLength(1)
  expect(buttons[0]).toStrictEqual(
    expect.objectContaining({
      name: 'openAgentTranscript:agent-1',
      onClick: 'handleClick',
      title: 'Open transcript',
    }),
  )
  // The header is itself a button, so the transcript button is not inside it.
  expect(findByClass(state, 'ClaudeAgentHeaderRow')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeAgentHeader')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeAgentHeader')[0].name).toBe('toggleTool:agent-1')
})
