import { expect, test } from '@jest/globals'
import type { PendingPermission } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getPermissionDiff } from '../src/parts/GetPermissionDiff/GetPermissionDiff.ts'
import {
  getPermissionKeyContext,
  permissionCancelContextKey,
  permissionOpenContextKey,
} from '../src/parts/GetPermissionKeyContext/GetPermissionKeyContext.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { createPermissionCard, findPermissionOption, getPermissionTitle, permissionOptions } from '../src/parts/PermissionCard/PermissionCard.ts'
import { render } from '../src/parts/Render/Render.ts'

const editPermission = (input: Readonly<Record<string, unknown>>, toolName = 'Edit'): PendingPermission => ({
  filePath: typeof input.file_path === 'string' ? input.file_path : '',
  input,
  requestId: 'mock-permission-request-1',
  toolName,
  toolUseId: 'tool-2',
})

test('offers yes, yes for all edits of the session, and no', () => {
  expect(permissionOptions.map((option) => [option.id, option.decision, option.hint])).toEqual([
    ['allow', 'allow', '1'],
    ['allowAll', 'allowAll', '2'],
    ['deny', 'deny', '3'],
  ])
  expect(findPermissionOption('deny')?.decision).toBe('deny')
  expect(findPermissionOption('missing')).toBeUndefined()
})

test('titles the card with the file name', () => {
  expect(getPermissionTitle('/test/math.js')).toBe('Make this edit to math.js?')
  expect(getPermissionTitle('C:\\work\\math.js')).toBe('Make this edit to math.js?')
  expect(getPermissionTitle('')).toBe('Make this edit?')
})

test('creates a card with the first option highlighted', () => {
  expect(createPermissionCard('run-1', editPermission({ file_path: '/a.js' }))).toEqual({
    focusIndex: 0,
    pending: editPermission({ file_path: '/a.js' }),
    runId: 'run-1',
    submitting: false,
  })
})

test('shows the replaced lines of an Edit', () => {
  const diff = getPermissionDiff(
    editPermission({ file_path: '/test/math.js', new_string: 'const a = 2\nconst b = 3', old_string: 'const a = 1\nconst b = 3' }),
  )
  expect(diff.added).toBe(1)
  expect(diff.removed).toBe(1)
  expect(diff.hunks[0].lines).toEqual([
    { text: 'const a = 1', type: 'removed' },
    { text: 'const a = 2', type: 'added' },
  ])
})

test('shows every line of a new file as added', () => {
  const diff = getPermissionDiff(editPermission({ content: 'one\ntwo\nthree', file_path: '/new.js' }, 'Write'))
  expect(diff.added).toBe(3)
  expect(diff.removed).toBe(0)
})

test('counts the changes of every edit of a MultiEdit', () => {
  const diff = getPermissionDiff(
    editPermission(
      {
        edits: [
          { new_string: 'b', old_string: 'a' },
          { new_string: 'x\ny', old_string: '' },
        ],
        file_path: '/m.js',
      },
      'MultiEdit',
    ),
  )
  expect(diff.added).toBe(3)
  expect(diff.removed).toBe(1)
})

test('shows the new source of a notebook cell as added', () => {
  const diff = getPermissionDiff(editPermission({ new_source: 'print(1)', notebook_path: '/n.ipynb' }, 'NotebookEdit'))
  expect(diff.added).toBe(1)
  expect(diff.removed).toBe(0)
})

test('keeps the key context to the shown card', () => {
  const closed = createInitialState()
  expect(getPermissionKeyContext(closed)[permissionOpenContextKey]).toBe(false)
  const open: ClaudeViewState = {
    ...closed,
    composerFocused: false,
    permission: createPermissionCard('run-1', editPermission({ file_path: '/a.js' })),
  }
  expect(getPermissionKeyContext(open)[permissionOpenContextKey]).toBe(true)
  expect(getPermissionKeyContext(open)[permissionCancelContextKey]).toBe(true)
  expect(getPermissionKeyContext({ ...open, composerFocused: true })[permissionCancelContextKey]).toBe(true)
})

test('renders the file, the counts and the choices of the card', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    permission: createPermissionCard('run-1', editPermission({ file_path: '/test/math.js', new_string: 'b', old_string: 'a' })),
  }
  const html = JSON.stringify(render(state))
  expect(html).toContain('Make this edit to math.js?')
  expect(html).toContain('ClaudePermissionOption')
  expect(html).toContain('Yes, allow all edits this session')
  expect(html).toContain('permissionOption:allowAll')
})
