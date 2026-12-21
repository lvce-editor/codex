import { expect, test } from '@jest/globals'
import type { ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getToolBadge } from '../src/parts/GetToolBadge/GetToolBadge.ts'
import { getToolStatus } from '../src/parts/Render/Render.ts'

const createTool = (overrides: Partial<ToolBlock> = {}): ToolBlock => ({
  id: 'tool-1',
  input: '{"command":"ls"}',
  name: 'Bash',
  result: '',
  status: 'done',
  type: 'tool',
  ...overrides,
})

const badgeOf = (block: ToolBlock): string | undefined => getToolBadge(block, block.status)?.label

test('a successful tool has no badge', () => {
  expect(getToolBadge(createTool(), 'done')).toBeUndefined()
  expect(getToolBadge(createTool({ status: 'running' }), 'running')).toBeUndefined()
})

test('a failed tool shows Failed', () => {
  expect(badgeOf(createTool({ name: 'Read', status: 'error' }))).toBe('Failed')
})

test('a denied tool shows Denied, even though its status is error', () => {
  expect(badgeOf(createTool({ failure: { kind: 'denied' }, status: 'error' }))).toBe('Denied')
})

test('a Bash exit code shows its code instead of Failed', () => {
  const block = createTool({ failure: { exitCode: 2, kind: 'exitCode' }, status: 'error' })
  expect(getToolBadge(block, 'error')).toStrictEqual({ kind: 'exitCode', label: 'Exit code 2' })
})

test('a cancelled tool shows Cancelled', () => {
  expect(getToolBadge(createTool({ status: 'running' }), 'cancelled')).toStrictEqual({ kind: 'cancelled', label: 'Cancelled' })
})

test('a tool still running in a running turn is running, and one without result in a stopped turn is cancelled', () => {
  expect(getToolStatus(createTool({ status: 'running' }), 'running')).toBe('running')
  expect(getToolStatus(createTool({ status: 'running' }), 'stopped')).toBe('cancelled')
  expect(getToolStatus(createTool({ status: 'running' }), 'completed')).toBe('cancelled')
  expect(getToolStatus(createTool({ status: 'done' }), 'completed')).toBe('done')
})
