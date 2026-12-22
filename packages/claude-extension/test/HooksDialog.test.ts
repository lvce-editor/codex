import { expect, test } from '@jest/globals'
import type { HooksListing } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getHookGroups } from '../src/parts/GetHookGroups/GetHookGroups.ts'
import { closedHooksDialog, hooksEmptyText, hooksEmptyTitle } from '../src/parts/HooksDialog/HooksDialog.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const listing: HooksListing = {
  error: '',
  events: [
    { name: 'PreToolUse', summary: 'Before tool execution' },
    { name: 'Stop', summary: 'Right before Claude concludes its response' },
  ],
  hooks: [
    { event: 'Stop', matcher: '', source: 'User settings (~/.claude/settings.json)', text: 'say done', type: 'command' },
    { event: 'PreToolUse', matcher: 'Bash', source: 'Project settings (.claude/settings.json)', text: 'npm run lint', type: 'command' },
    { event: 'PreToolUse', matcher: '', source: 'Project settings (.claude/settings.json)', text: 'echo all', type: 'command' },
  ],
}

const withDialog = (dialog: Partial<ClaudeViewState['hooksDialog']>): ClaudeViewState => ({
  ...createInitialState(),
  hooksDialog: { ...closedHooksDialog, visible: true, ...dialog },
})

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('groups the hooks by event in the order of the events of the CLI', () => {
  expect(getHookGroups(listing)).toStrictEqual([
    {
      hooks: [listing.hooks[1], listing.hooks[2]],
      name: 'PreToolUse',
      summary: 'Before tool execution',
    },
    {
      hooks: [listing.hooks[0]],
      name: 'Stop',
      summary: 'Right before Claude concludes its response',
    },
  ])
})

test('lists hooks of events that the CLI does not list after the others, and leaves out events without hooks', () => {
  const groups = getHookGroups({
    error: '',
    events: [
      { name: 'SessionStart', summary: 'When a new session is started' },
      { name: 'PreToolUse', summary: 'Before tool execution' },
    ],
    hooks: [
      { event: 'Notification', matcher: '', source: '', text: 'notify-send claude', type: 'command' },
      { event: 'PreToolUse', matcher: 'Edit', source: '', text: 'check', type: 'command' },
    ],
  })
  expect(groups.map((group) => [group.name, group.summary])).toStrictEqual([
    ['PreToolUse', 'Before tool execution'],
    ['Notification', ''],
  ])
  expect(getHookGroups({ error: '', events: [], hooks: [] })).toStrictEqual([])
})

test('renders no dialog while it is closed', () => {
  const state = createInitialState()
  expect(findByClass(state, 'ClaudeHooksDialog')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeDialogOverlayHidden')).toHaveLength(7)
})

test('renders the hooks of each event under its name', () => {
  const state = withDialog({ listing })
  const [dialog] = findByClass(state, 'ClaudeHooksDialog')
  expect(dialog).toMatchObject({ ariaLabel: 'Hooks', ariaModal: true, role: 'dialog' })
  expect(findByClass(state, 'ClaudeHooksEvent')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeHooksItem')).toHaveLength(3)
  expect(findByClass(state, 'ClaudeHooksItemMatcher')).toHaveLength(1)
  const texts = getTexts(state)
  expect(texts).toContain('Hooks')
  expect(texts).toContain('PreToolUse')
  expect(texts).toContain('Before tool execution')
  expect(texts).toContain('Bash')
  expect(texts).toContain('npm run lint')
  expect(texts).toContain('Project settings (.claude/settings.json)')
  expect(texts).toContain('Learn more about hooks')
  expect(texts.indexOf('PreToolUse')).toBeLessThan(texts.indexOf('npm run lint'))
  expect(texts.indexOf('npm run lint')).toBeLessThan(texts.indexOf('Stop'))
  expect(texts).not.toContain(hooksEmptyTitle)
})

test('renders an empty state without hooks', () => {
  const state = withDialog({ listing: { error: '', events: [], hooks: [] } })
  expect(findByClass(state, 'ClaudeHooksEmpty')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeHooksEvent')).toHaveLength(0)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining([hooksEmptyTitle, hooksEmptyText]))
})

test('renders loading, updating and error states', () => {
  expect(getTexts(withDialog({ loading: true }))).toContain('Loading hooks…')
  // The previous hooks stay while they are read again.
  const updating = withDialog({ listing, loading: true })
  expect(findByClass(updating, 'ClaudeHooksItem')).toHaveLength(3)
  expect(getTexts(updating)).toContain('Updating…')
  const failed = withDialog({ error: 'The node process could not start.' })
  expect(findByClass(failed, 'ClaudeHooksError')).toHaveLength(1)
  expect(getTexts(failed)).toContain('The node process could not start.')
  const cliError = withDialog({ error: 'Unknown request', listing: { error: 'Unknown request', events: [], hooks: [] } })
  expect(getTexts(cliError)).toContain('Unknown request')
  expect(findByClass(cliError, 'ClaudeHooksEmpty')).toHaveLength(0)
})
