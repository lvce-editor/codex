import { expect, test } from '@jest/globals'
import type { ClaudeEntry, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getChangedLines, getChangedLinesTitle } from '../src/parts/GetChangedLines/GetChangedLines.ts'

const createEntry = (blocks: readonly ToolBlock[]): ClaudeEntry =>
  ({
    blocks: blocks.map((block) => ({ ...block, type: 'tool' as const })),
    error: '',
    errorDetail: '',
    errorKind: '',
    id: 'run-1',
    output: '',
    prompt: 'Edit',
    rateLimit: null,
    status: 'completed',
  }) as unknown as ClaudeEntry

const createTool = (name: string, input: Readonly<Record<string, unknown>>, status: ToolBlock['status'] = 'done'): ToolBlock =>
  ({ id: `${name}-${Math.random()}`, input: JSON.stringify(input), name, result: '', status, type: 'tool' }) as unknown as ToolBlock

test('counts no changes for an empty chat', () => {
  expect(getChangedLines([])).toStrictEqual({ added: 0, files: 0, removed: 0 })
})

test('sums added and removed lines of successful edits across files', () => {
  const entries = [
    createEntry([
      createTool('Edit', { file_path: '/src/a.ts', new_string: 'const a = 2', old_string: 'const a = 1' }),
      createTool('Write', { content: 'one\ntwo\nthree\n', file_path: '/src/b.ts' }),
    ]),
    createEntry([
      createTool('MultiEdit', {
        edits: [
          { new_string: 'x\ny', old_string: 'x' },
          { new_string: 'z', old_string: 'w' },
        ],
        file_path: '/src/a.ts',
      }),
    ]),
  ]
  // Edit: 1 added, 1 removed. Write: 3 added. MultiEdit: 1 + 1 added, 1 removed (the shared line x is skipped).
  expect(getChangedLines(entries)).toStrictEqual({ added: 1 + 3 + 2, files: 2, removed: 1 + 0 + 1 })
})

test('ignores failed, denied, running and non-file tool calls', () => {
  const entries = [
    createEntry([
      createTool('Edit', { file_path: '/src/a.ts', new_string: 'b', old_string: 'a' }, 'error'),
      createTool('Edit', { file_path: '/src/a.ts', new_string: 'b', old_string: 'a' }, 'cancelled'),
      createTool('Edit', { file_path: '/src/a.ts', new_string: 'b', old_string: 'a' }, 'running'),
      createTool('Bash', { command: 'ls', file_path: '/src/a.ts' }),
      createTool('Edit', { new_string: 'b', old_string: 'a' }),
    ]),
  ]
  expect(getChangedLines(entries)).toStrictEqual({ added: 0, files: 0, removed: 0 })
})

test('does not count a file for an edit that changed no lines', () => {
  const entries = [createEntry([createTool('Edit', { file_path: '/src/a.ts', new_string: 'same', old_string: 'same' })])]
  expect(getChangedLines(entries)).toStrictEqual({ added: 0, files: 0, removed: 0 })
})

test('describes the changes in the tooltip', () => {
  expect(getChangedLinesTitle({ added: 533, files: 1, removed: 0 })).toBe(
    'Review changes: 1 file, 533 lines added. May miss changes made outside this session.',
  )
  expect(getChangedLinesTitle({ added: 1, files: 2, removed: 1 })).toBe(
    'Review changes: 2 files, 1 line added, 1 line removed. May miss changes made outside this session.',
  )
})
