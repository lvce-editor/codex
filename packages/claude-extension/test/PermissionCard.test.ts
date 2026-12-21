import { expect, test } from '@jest/globals'
import type { PendingPermission, PermissionRule, PermissionSuggestion } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getPermissionDiff } from '../src/parts/GetPermissionDiff/GetPermissionDiff.ts'
import {
  getPermissionKeyContext,
  permissionCancelContextKey,
  permissionFocusContextKey,
  permissionOpenContextKey,
  permissionSubmitContextKey,
} from '../src/parts/GetPermissionKeyContext/GetPermissionKeyContext.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import {
  createPermissionCard,
  findPermissionOption,
  getAllowAlwaysLabel,
  getAllowAlwaysText,
  getDefaultPermissionScope,
  getPermissionCancelAction,
  getPermissionCardLabel,
  getPermissionCardTitle,
  getPermissionDescription,
  getPermissionDetail,
  getPermissionDiffToggleLabel,
  getPermissionOptions,
  getPermissionScopeLabel,
  getPermissionTitle,
  isPermissionScope,
  permissionOptions,
  permissionScopes,
} from '../src/parts/PermissionCard/PermissionCard.ts'
import { render } from '../src/parts/Render/Render.ts'

const editPermission = (input: Readonly<Record<string, unknown>>, toolName = 'Edit'): PendingPermission => ({
  description: '',
  filePath: typeof input.file_path === 'string' ? input.file_path : '',
  input,
  requestId: 'mock-permission-request-1',
  suggestions: [],
  toolName,
  toolUseId: 'tool-2',
})

// The suggestion of claude 2.1.353 for `npm init -y --scope=@probe`.
const npmInitSuggestion: PermissionSuggestion = {
  destination: 'localSettings',
  rules: [{ ruleContent: 'npm init *', toolName: 'Bash' }],
  type: 'addRules',
}

const bashPermission = (suggestions: readonly PermissionSuggestion[] = [npmInitSuggestion]): PendingPermission => ({
  description: 'Initialize package.json with scope',
  filePath: '',
  input: { command: 'npm init -y --scope=@comparison', description: 'Initialize package.json with scope' },
  requestId: 'mock-permission-request-1',
  suggestions,
  toolName: 'Bash',
  toolUseId: 'tool-1',
})

const webFetchPermission: PendingPermission = {
  description: 'https://example.com',
  filePath: '',
  input: { prompt: 'Summarize', url: 'https://example.com' },
  requestId: 'mock-permission-request-1',
  suggestions: [{ destination: 'localSettings', rules: [{ ruleContent: 'domain:example.com', toolName: 'WebFetch' }], type: 'addRules' }],
  toolName: 'WebFetch',
  toolUseId: 'tool-1',
}

test('offers yes, yes for all edits of the session, and no', () => {
  expect(permissionOptions.map((option) => [option.id, option.decision, option.hint, option.label])).toStrictEqual([
    ['allow', 'allow', '', 'Yes'],
    ['allowAll', 'allowAll', '', 'Yes, allow all edits and deletes this session'],
    ['deny', 'deny', 'Esc', 'No'],
  ])
  expect(getPermissionOptions(editPermission({ file_path: '/a.js' }))).toBe(permissionOptions)
  expect(findPermissionOption(editPermission({ file_path: '/a.js' }), 'deny')?.decision).toBe('deny')
  expect(findPermissionOption(editPermission({ file_path: '/a.js' }), 'allowAlways')).toBeUndefined()
  expect(findPermissionOption(editPermission({ file_path: '/a.js' }), 'missing')).toBeUndefined()
})

test('offers to save the suggested rule of a Bash command', () => {
  expect(getPermissionOptions(bashPermission()).map((option) => [option.id, option.decision, option.hint, option.label])).toStrictEqual([
    ['allow', 'allow', '', 'Yes'],
    ['allowAlways', 'allowAlways', '', 'Yes, allow npm init * for'],
    ['deny', 'deny', 'Esc', 'No'],
  ])
  expect(findPermissionOption(bashPermission(), 'allowAll')).toBeUndefined()
})

test('offers only yes and no without suggestions', () => {
  expect(getPermissionOptions(bashPermission([])).map((option) => [option.id, option.hint, option.label])).toStrictEqual([
    ['allow', '', 'Yes'],
    ['deny', 'Esc', 'No'],
  ])
  expect(findPermissionOption(bashPermission([]), 'allowAlways')).toBeUndefined()
})

const rule = (ruleContent: string, toolName = 'Bash'): PermissionRule => ({ ruleContent, toolName })

test('labels "don\'t ask again" with the rules, before the scope menu', () => {
  expect(getAllowAlwaysLabel([])).toBe('')
  expect(getAllowAlwaysLabel([{ destination: 'projectSettings', rules: [rule('git status *'), rule('ls')], type: 'addRules' }])).toBe(
    'Yes, allow git status *, ls for',
  )
  expect(getAllowAlwaysLabel([{ destination: 'userSettings', rules: [rule('', 'WebSearch')], type: 'addRules' }])).toBe('Yes, allow WebSearch for')
  expect(getAllowAlwaysLabel([{ destination: 'session', rules: [], type: 'addDirectories' }])).toBe("Yes, and don't ask again")
  expect(getAllowAlwaysLabel([{ destination: 'cliArg', rules: [rule('ls')], type: 'addRules' }])).toBe('Yes, allow ls for')
})

test('splits the always-allow label so that the rule can be shown in bold', () => {
  expect(getAllowAlwaysText([])).toStrictEqual({ prefix: '', rule: '', suffix: '' })
  expect(getAllowAlwaysText([{ destination: 'localSettings', rules: [rule('npm init *')], type: 'addRules' }])).toStrictEqual({
    prefix: 'Yes, allow ',
    rule: 'npm init *',
    suffix: ' for',
  })
  expect(getAllowAlwaysText([{ destination: 'localSettings', rules: [], type: 'addDirectories' }])).toStrictEqual({
    prefix: "Yes, and don't ask again",
    rule: '',
    suffix: '',
  })
})

test('offers the three scopes, and starts with the scope that the CLI suggests', () => {
  expect(permissionScopes.map((scope) => [scope.id, scope.label])).toStrictEqual([
    ['localSettings', 'this project (just you)'],
    ['projectSettings', 'this project (shared)'],
    ['userSettings', 'all projects'],
  ])
  expect(getPermissionScopeLabel('projectSettings')).toBe('this project (shared)')
  expect(isPermissionScope('userSettings')).toBe(true)
  expect(isPermissionScope('session')).toBe(false)
  expect(getDefaultPermissionScope([])).toBe('localSettings')
  expect(getDefaultPermissionScope([{ destination: 'projectSettings', rules: [], type: 'addRules' }])).toBe('projectSettings')
  expect(getDefaultPermissionScope([{ destination: 'session', rules: [], type: 'addRules' }])).toBe('localSettings')
})

test('titles the card by the tool', () => {
  expect(getPermissionCardTitle(editPermission({ file_path: '/test/math.js' }))).toBe('Make this edit to math.js?')
  expect(getPermissionCardTitle(bashPermission())).toBe('Allow this bash command?')
  expect(getPermissionCardTitle(webFetchPermission)).toBe('Allow this fetch?')
  expect(getPermissionCardTitle({ ...webFetchPermission, toolName: 'WebSearch' })).toBe('Allow WebSearch?')
  expect(getPermissionCardLabel(editPermission({ file_path: '/a.js' }))).toBe('Permission for the edit')
  expect(getPermissionCardLabel(bashPermission())).toBe('Permission for the tool call')
})

test('shows the command and description of Bash, and the URL of WebFetch once', () => {
  expect(getPermissionDetail(bashPermission())).toBe('npm init -y --scope=@comparison')
  expect(getPermissionDescription(bashPermission())).toBe('Initialize package.json with scope')
  expect(getPermissionDetail(webFetchPermission)).toBe('https://example.com')
  expect(getPermissionDescription(webFetchPermission)).toBe('')
  expect(getPermissionDetail({ ...webFetchPermission, input: { pattern: '*.ts' }, toolName: 'Glob' })).toBe('*.ts')
  expect(getPermissionDetail({ ...webFetchPermission, input: {}, toolName: 'Other' })).toBe('')
})

test('titles the card with the file name', () => {
  expect(getPermissionTitle('/test/math.js')).toBe('Make this edit to math.js?')
  expect(getPermissionTitle('C:\\work\\math.js')).toBe('Make this edit to math.js?')
  expect(getPermissionTitle('')).toBe('Make this edit?')
})

test('creates a card with the first option highlighted', () => {
  expect(createPermissionCard('run-1', editPermission({ file_path: '/a.js' }))).toStrictEqual({
    collapsed: false,
    feedback: '',
    feedbackFocused: false,
    focusIndex: 0,
    pending: editPermission({ file_path: '/a.js' }),
    runId: 'run-1',
    scope: 'localSettings',
    scopeMenuOpen: false,
    submitting: false,
  })
})

test('shows the replaced lines of an Edit', () => {
  const diff = getPermissionDiff(
    editPermission({ file_path: '/test/math.js', new_string: 'const a = 2\nconst b = 3', old_string: 'const a = 1\nconst b = 3' }),
  )
  expect(diff.added).toBe(1)
  expect(diff.removed).toBe(1)
  expect(diff.hunks[0].lines).toStrictEqual([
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
  expect(getPermissionKeyContext(open)[permissionFocusContextKey]).toBe(true)
  expect(getPermissionKeyContext(open)[permissionSubmitContextKey]).toBe(true)
})

test('lets the feedback field take number keys but keeps Enter to send it', () => {
  const closed = createInitialState()
  const card = createPermissionCard('run-1', bashPermission())
  const typing: ClaudeViewState = { ...closed, composerFocused: false, permission: { ...card, feedbackFocused: true } }
  expect(getPermissionKeyContext(typing)[permissionFocusContextKey]).toBe(false)
  expect(getPermissionKeyContext(typing)[permissionSubmitContextKey]).toBe(true)
})

test('renders the file, the counts and the choices of the card', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    permission: createPermissionCard('run-1', editPermission({ file_path: '/test/math.js', new_string: 'b', old_string: 'a' })),
  }
  const html = JSON.stringify(render(state))
  expect(html).toContain('Make this edit to math.js?')
  expect(html).toContain('ClaudePermissionOption')
  expect(html).toContain('Yes, allow all edits and deletes this session')
  expect(html).toContain('permissionOption:allowAll')
  expect(html).toContain('Tell Claude what to do instead')
})

test('renders the command, the description and the choices of a Bash card', () => {
  const card = createPermissionCard('run-1', bashPermission())
  const html = JSON.stringify(render({ ...createInitialState(), permission: card }))
  expect(html).toContain('Allow this bash command?')
  expect(html).toContain('ClaudePermissionCommand')
  expect(html).toContain('npm init -y --scope=@comparison')
  expect(html).toContain('Initialize package.json with scope')
  expect(html).toContain('permissionOption:allowAlways')
  expect(html).not.toContain('permissionOption:allowAll"')
  expect(html).not.toContain('ClaudePermissionDiff')
  expect(html).not.toContain('sendPermissionFeedback')
  expect(html).toContain('"className":"ClaudePermissionRule"')
  expect(html).toContain('togglePermissionScope')
  expect(html).not.toContain('permissionScope:localSettings')
  const typed = JSON.stringify(render({ ...createInitialState(), permission: { ...card, feedback: 'Use pnpm' } }))
  expect(typed).toContain('sendPermissionFeedback')
})

test('shows the scope menu with its three scopes only while it is open', () => {
  const card = createPermissionCard('run-1', bashPermission())
  const closed = JSON.stringify(render({ ...createInitialState(), permission: card }))
  expect(closed).not.toContain('ClaudePermissionScopeMenu')
  const open = JSON.stringify(render({ ...createInitialState(), permission: { ...card, scopeMenuOpen: true } }))
  expect(open).toContain('ClaudePermissionScopeMenu')
  expect(open).toContain('permissionScope:localSettings')
  expect(open).toContain('permissionScope:projectSettings')
  expect(open).toContain('permissionScope:userSettings')
})

test('makes Escape clear the feedback field while it has the focus, and deny otherwise', () => {
  const card = createPermissionCard('run-1', bashPermission())
  expect(getPermissionCancelAction(card)).toBe('deny')
  expect(getPermissionCancelAction({ ...card, feedback: 'Use pnpm' })).toBe('deny')
  expect(getPermissionCancelAction({ ...card, feedbackFocused: true })).toBe('clearFeedback')
  expect(getPermissionCancelAction({ ...card, feedback: 'Use pnpm', feedbackFocused: true })).toBe('clearFeedback')
})

test('shows the full path of an edit, and its diff until the chevron collapses it', () => {
  const card = createPermissionCard('run-1', editPermission({ file_path: '/test/math.js', new_string: 'b', old_string: 'a' }))
  expect(card.collapsed).toBe(false)
  const shown = JSON.stringify(render({ ...createInitialState(), permission: card }))
  expect(shown).toContain('"/test/math.js"')
  expect(shown).toContain('"className":"ClaudePermissionDiff"')
  expect(shown).toContain('permissionDiff:toggle')
  expect(shown).toContain('Hide the diff')
  expect(getPermissionDiffToggleLabel(false)).toBe('Hide the diff')
  expect(getPermissionDiffToggleLabel(true)).toBe('Show the diff')

  const collapsed = JSON.stringify(render({ ...createInitialState(), permission: { ...card, collapsed: true } }))
  expect(collapsed).not.toContain('"className":"ClaudePermissionDiff"')
  expect(collapsed).toContain('"/test/math.js"')
  expect(collapsed).toContain('ClaudePermissionDiffToggleCollapsed')
  expect(collapsed).toContain('Show the diff')
  // The choices of the card stay while the diff is collapsed.
  expect(collapsed).toContain('permissionOption:allow')
  expect(collapsed).toContain('permissionOption:deny')
})
