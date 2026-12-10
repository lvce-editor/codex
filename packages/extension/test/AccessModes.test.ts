import { expect, test } from '@jest/globals'
import type { CodexSettings } from '../src/parts/CodexTypes/CodexTypes.ts'
import { getAccessLabel } from '../src/parts/GetAccessLabel/GetAccessLabel.ts'
import { getAccessMenuItems } from '../src/parts/GetAccessMenuItems/GetAccessMenuItems.ts'
import { getAccessSessionOptions } from '../src/parts/GetAccessSessionOptions/GetAccessSessionOptions.ts'
import { getConfiguredAccessMode } from '../src/parts/GetConfiguredAccessMode/GetConfiguredAccessMode.ts'
import { getCurrentAccessMode } from '../src/parts/GetCurrentAccessMode/GetCurrentAccessMode.ts'
import { getInitialAccessIndex } from '../src/parts/GetInitialAccessIndex/GetInitialAccessIndex.ts'
import { getSelectedAccessModeId } from '../src/parts/GetSelectedAccessModeId/GetSelectedAccessModeId.ts'
import { moveAccessSelection } from '../src/parts/MoveAccessSelection/MoveAccessSelection.ts'

const createSettings = (
  overrides: Readonly<Partial<CodexSettings>> = {},
): CodexSettings => ({
  approvalPolicy: null,
  approvalsReviewer: null,
  model: null,
  reasoningEffort: null,
  sandboxMode: null,
  ...overrides,
})

test('maps the Codex configuration to an access mode', () => {
  expect(getConfiguredAccessMode(undefined)).toBe('')
  expect(
    getConfiguredAccessMode(
      createSettings({
        approvalPolicy: 'never',
        sandboxMode: 'danger-full-access',
      }),
    ),
  ).toBe('full')
  expect(
    getConfiguredAccessMode(
      createSettings({
        approvalPolicy: 'on-request',
        sandboxMode: 'workspace-write',
      }),
    ),
  ).toBe('ask')
  expect(
    getConfiguredAccessMode(
      createSettings({
        approvalPolicy: 'on-request',
        approvalsReviewer: 'auto_review',
        sandboxMode: 'workspace-write',
      }),
    ),
  ).toBe('auto')
  expect(
    getConfiguredAccessMode(
      createSettings({
        approvalsReviewer: 'guardian_subagent',
        sandboxMode: 'workspace-write',
      }),
    ),
  ).toBe('auto')
  expect(
    getConfiguredAccessMode(
      createSettings({
        approvalPolicy: 'never',
        sandboxMode: 'workspace-write',
      }),
    ),
  ).toBe('')
  expect(
    getConfiguredAccessMode(createSettings({ sandboxMode: 'read-only' })),
  ).toBe('')
  expect(getConfiguredAccessMode(createSettings())).toBe('')
})

test('labels the current access', () => {
  expect(getAccessLabel({ selectedAccess: '', settings: undefined })).toBe('')
  expect(
    getAccessLabel({
      selectedAccess: '',
      settings: createSettings({ sandboxMode: 'danger-full-access' }),
    }),
  ).toBe('Full access')
  expect(
    getAccessLabel({
      selectedAccess: '',
      settings: createSettings({ sandboxMode: 'read-only' }),
    }),
  ).toBe('Read only')
  expect(
    getAccessLabel({
      selectedAccess: '',
      settings: createSettings({
        approvalPolicy: 'never',
        sandboxMode: 'workspace-write',
      }),
    }),
  ).toBe('Workspace write')
  expect(
    getAccessLabel({ selectedAccess: '', settings: createSettings() }),
  ).toBe('Default access')
  expect(
    getAccessLabel({
      selectedAccess: 'auto',
      settings: createSettings({ sandboxMode: 'read-only' }),
    }),
  ).toBe('Approve for me')
})

test('prefers the access chosen in the picker over the configuration', () => {
  const settings = createSettings({ sandboxMode: 'danger-full-access' })
  expect(getCurrentAccessMode({ selectedAccess: '', settings })).toBe('full')
  expect(getCurrentAccessMode({ selectedAccess: 'ask', settings })).toBe('ask')
  expect(getCurrentAccessMode({ selectedAccess: 'unknown', settings })).toBe(
    'full',
  )
})

test('lists the access modes like the Codex VS Code extension', () => {
  const items = getAccessMenuItems({
    selectedAccess: 'auto',
    settings: undefined,
  })
  expect(
    items.map(({ checked, description, label }) => ({
      checked,
      description,
      label,
    })),
  ).toEqual([
    {
      checked: false,
      description: 'Always ask to edit external files and use the internet',
      label: 'Ask for approval',
    },
    {
      checked: true,
      description: 'Only ask for actions detected as potentially unsafe',
      label: 'Approve for me',
    },
    {
      checked: false,
      description:
        'Unrestricted access to the internet and any file on your computer',
      label: 'Full access',
    },
  ])
})

test('highlights the current mode and wraps keyboard selection', () => {
  const settings = createSettings({ sandboxMode: 'danger-full-access' })
  expect(getInitialAccessIndex({ selectedAccess: '', settings })).toBe(2)
  expect(
    getInitialAccessIndex({
      selectedAccess: '',
      settings: createSettings({ sandboxMode: 'read-only' }),
    }),
  ).toBe(0)
  const state = {
    accessMenu: { selectedIndex: 2, visible: true },
    selectedAccess: '',
    settings,
  }
  expect(getSelectedAccessModeId(state)).toBe('full')
  expect(moveAccessSelection(state, 1)).toBe(0)
  expect(moveAccessSelection(state, -1)).toBe(1)
  expect(
    moveAccessSelection(
      { ...state, accessMenu: { selectedIndex: 0, visible: true } },
      -1,
    ),
  ).toBe(2)
})

test('sends access settings only after an access mode was chosen', () => {
  const settings = createSettings({ sandboxMode: 'danger-full-access' })
  expect(getAccessSessionOptions({ selectedAccess: '', settings })).toEqual({})
  expect(getAccessSessionOptions({ selectedAccess: 'ask', settings })).toEqual({
    approvalPolicy: 'on-request',
    approvalsReviewer: 'user',
    sandbox: 'workspace-write',
  })
  expect(getAccessSessionOptions({ selectedAccess: 'auto', settings })).toEqual(
    {
      approvalPolicy: 'on-request',
      approvalsReviewer: 'auto_review',
      sandbox: 'workspace-write',
    },
  )
  expect(getAccessSessionOptions({ selectedAccess: 'full', settings })).toEqual(
    {
      approvalPolicy: 'never',
      approvalsReviewer: 'user',
      sandbox: 'danger-full-access',
    },
  )
})
