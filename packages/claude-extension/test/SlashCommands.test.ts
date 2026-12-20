import { expect, test } from '@jest/globals'
import type { CliCommand } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { getCliMenuItems } from '../src/parts/GetCliMenuItems/GetCliMenuItems.ts'
import { getSlashMenuItems } from '../src/parts/GetSlashMenuItems/GetSlashMenuItems.ts'
import { getSlashQuery } from '../src/parts/GetSlashQuery/GetSlashQuery.ts'
import { getSlashSelectedIndex } from '../src/parts/GetSlashSelectedIndex/GetSlashSelectedIndex.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isSlashMenuOpen } from '../src/parts/IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { moveSlashSelection } from '../src/parts/MoveSlashSelection/MoveSlashSelection.ts'
import { needsCommandArgument } from '../src/parts/NeedsCommandArgument/NeedsCommandArgument.ts'
import { renderSlashItem } from '../src/parts/RenderSlashItem/RenderSlashItem.ts'
import { replaceSlashQuery } from '../src/parts/ReplaceSlashQuery/ReplaceSlashQuery.ts'

const withPrompt = (prompt: string, cliCommands: readonly CliCommand[] = []): ClaudeViewState => ({
  ...createInitialState(),
  cliCommands,
  prompt,
})

const command = (name: string, description = '', source = '', argumentHint = ''): CliCommand => ({
  argumentHint,
  description,
  name,
  source,
})

const cliCommands: readonly CliCommand[] = [
  command('compact', 'Free up context by summarizing the conversation so far', '', '<optional custom summarization instructions>'),
  command('remote-control', 'View and control this session from claude.ai/code'),
  command('model', 'Set the AI model for Claude Code', '', '<model>'),
  command('morning', 'Render the morning brief', 'claude.ai sync'),
  command('fast', 'Toggle fast mode'),
  command('review-pr', 'Review a pull request', 'user'),
  // The actions of the extension replace these commands of the CLI.
  command('clear', 'Start a new session with empty context'),
  command('usage', 'Show session cost and plan usage'),
]

// The texts of the spans of an item, separated by |.
const getText = (tree: TreeNode): string =>
  tree.children.map((child) => child.children.map((textChild) => String(textChild.node.text)).join('')).join('|')

test('reads the query of a prompt that starts with a slash', () => {
  expect(getSlashQuery('/')).toBe('')
  expect(getSlashQuery('/Mod')).toBe('mod')
  expect(getSlashQuery('hello')).toBeUndefined()
  expect(getSlashQuery('/mod now')).toBeUndefined()
})

test('reads the query of a slash typed after whitespace in the middle of text', () => {
  expect(getSlashQuery('hello /')).toBe('')
  expect(getSlashQuery('hello /Mod')).toBe('mod')
  expect(getSlashQuery('first line\n/comp')).toBe('comp')
  expect(getSlashQuery('hello\t/')).toBe('')
})

test('does not read a query for a slash inside a word or path', () => {
  expect(getSlashQuery('src/a')).toBeUndefined()
  expect(getSlashQuery('hello/')).toBeUndefined()
  expect(getSlashQuery('see src/a')).toBeUndefined()
  expect(getSlashQuery('@src/a')).toBeUndefined()
  expect(getSlashQuery('hello /mod now')).toBeUndefined()
  expect(getSlashQuery('hello / ')).toBeUndefined()
})

test('opens the menu for a slash typed after a space in the middle of text', () => {
  expect(isSlashMenuOpen(withPrompt('hello /'))).toBe(true)
  expect(getSlashMenuItems(withPrompt('hello /mod', cliCommands)).map((item) => item.id)).toEqual(['switchModel', 'fastMode', 'modes', 'cli:model'])
  expect(isSlashMenuOpen(withPrompt('src/a', cliCommands))).toBe(false)
})

test('replaces only the slash command being typed', () => {
  expect(replaceSlashQuery('hello /mod', '/model ')).toBe('hello /model ')
  expect(replaceSlashQuery('/mod', '/model ')).toBe('/model ')
  expect(replaceSlashQuery('hello /att', '')).toBe('hello ')
  expect(replaceSlashQuery('/att', '')).toBe('')
  expect(replaceSlashQuery('a /b\nhello /mod', '/model ')).toBe('a /b\nhello /model ')
  expect(replaceSlashQuery('hello /mod', '/$&cost ')).toBe('hello /$&cost ')
  expect(replaceSlashQuery('src/a', '/model ')).toBe('src/a')
})

test('lists every command for a bare slash and filters by the query', () => {
  expect(getSlashMenuItems(withPrompt('/')).map((item) => item.id)).toEqual([
    'attachFile',
    'mentionFile',
    'rewind',
    'bookmarks',
    'exportSession',
    'clear',
    'switchModel',
    'effort',
    'fastMode',
    'modes',
    'browseCommands',
    'instructions',
    'generalConfig',
    'accountUsage',
    'helpDocs',
    'reportProblem',
  ])
  expect(getSlashMenuItems(withPrompt('/mod')).map((item) => item.id)).toEqual(['switchModel', 'fastMode', 'modes'])
  expect(getSlashMenuItems(withPrompt('/file')).map((item) => item.id)).toEqual(['attachFile', 'mentionFile'])
  expect(getSlashMenuItems(withPrompt('/usage')).map((item) => item.id)).toEqual(['accountUsage'])
  expect(getSlashMenuItems(withPrompt('/clear')).map((item) => item.id)).toEqual(['clear'])
  expect(getSlashMenuItems(withPrompt('/zzz'))).toEqual([])
  expect(getSlashMenuItems(withPrompt('hello'))).toEqual([])
})

test('stays closed for a dismissed prompt until the prompt changes', () => {
  const state = {
    ...withPrompt('/mo'),
    slashMenu: { dismissedPrompt: '/mo', selectedIndex: 0 },
  }
  expect(getSlashMenuItems(state)).toEqual([])
  expect(isSlashMenuOpen(state)).toBe(false)
  expect(isSlashMenuOpen({ ...state, prompt: '/mod' })).toBe(true)
})

test('yields to the other menus of the view', () => {
  const state = withPrompt('/')
  expect(isSlashMenuOpen(state)).toBe(true)
  expect(isSlashMenuOpen({ ...state, addMenu: { selectedIndex: 0, visible: true } })).toBe(false)
  expect(
    isSlashMenuOpen({
      ...state,
      permissionMenu: { selectedIndex: 0, visible: true },
    }),
  ).toBe(false)
  expect(isSlashMenuOpen({ ...state, historyVisible: true })).toBe(false)
})

test('wraps the highlight around the items', () => {
  expect(moveSlashSelection(0, -1, 4)).toBe(3)
  expect(moveSlashSelection(3, 1, 4)).toBe(0)
  expect(moveSlashSelection(1, 1, 4)).toBe(2)
  expect(moveSlashSelection(0, 1, 0)).toBe(0)
})

test('keeps the highlight inside the items after the query changed', () => {
  expect(getSlashSelectedIndex(3, 1)).toBe(0)
  expect(getSlashSelectedIndex(-1, 4)).toBe(0)
})

test('lists the commands of the Claude CLI after the actions of the extension', () => {
  const items = getSlashMenuItems(withPrompt('/', cliCommands))
  expect(items.map((item) => item.label)).toEqual([
    'Attach file',
    'Mention file from this project',
    'Rewind',
    'Bookmarks',
    'Export session',
    'Clear session',
    'Switch model',
    'Effort',
    'Toggle fast mode',
    'Modes',
    'Slash commands',
    'Instructions',
    'Extension settings',
    'Account and usage',
    'View help docs',
    'Report a problem',
    '/compact',
    '/remote-control',
    '/model',
    '/morning',
    '/review-pr',
  ])
  expect(items.at(-1)).toEqual({
    description: 'Review a pull request',
    id: 'cli:review-pr',
    label: '/review-pr',
    section: 'Slash commands',
    source: 'user',
  })
})

test('filters the commands of the CLI by name, then by description', () => {
  // Names that start with the query come first, then names and descriptions
  // that contain it.
  expect(getSlashMenuItems(withPrompt('/mo', cliCommands)).map((item) => item.id)).toEqual([
    'switchModel',
    'fastMode',
    'modes',
    'cli:model',
    'cli:morning',
    'cli:remote-control',
  ])
  expect(getSlashMenuItems(withPrompt('/COMP', cliCommands)).map((item) => item.id)).toEqual(['cli:compact'])
  expect(getSlashMenuItems(withPrompt('/zzz', cliCommands))).toEqual([])
})

test('shows a command once when the extension or the CLI lists it twice', () => {
  const items = getCliMenuItems([command('init', 'First'), command('init', 'Second'), command('clear'), command('usage')], '')
  expect(items.map((item) => [item.id, item.description])).toEqual([['cli:init', 'First']])
  expect(getSlashMenuItems(withPrompt('/clear', cliCommands)).map((item) => item.id)).toEqual(['clear'])
  expect(getSlashMenuItems(withPrompt('/usage', cliCommands)).map((item) => item.id)).toEqual(['accountUsage'])
  expect(getSlashMenuItems(withPrompt('/fast', cliCommands)).map((item) => item.id)).toEqual(['fastMode'])
})

test('shows whether fast mode is on with the switch of its action', () => {
  const off = getSlashMenuItems(withPrompt('/fast')).find((item) => item.id === 'fastMode')
  const on = getSlashMenuItems({ ...withPrompt('/fast'), selectedFastMode: true }).find((item) => item.id === 'fastMode')
  expect(off).toMatchObject({ checked: false, label: 'Toggle fast mode', section: 'Model' })
  expect(on).toMatchObject({ checked: true })
  // The other items have no switch.
  expect(getSlashMenuItems(withPrompt('/effort'))[0]).not.toHaveProperty('checked')
})

test('shows only the actions of the extension without commands of the CLI', () => {
  expect(getSlashMenuItems(withPrompt('/', [])).map((item) => item.id)).toEqual([
    'attachFile',
    'mentionFile',
    'rewind',
    'bookmarks',
    'exportSession',
    'clear',
    'switchModel',
    'effort',
    'fastMode',
    'modes',
    'browseCommands',
    'instructions',
    'generalConfig',
    'accountUsage',
    'helpDocs',
    'reportProblem',
  ])
})

test('puts commands with a required argument in the prompt instead of sending them', () => {
  expect(needsCommandArgument('<model>')).toBe(true)
  expect(needsCommandArgument(' <instruction>')).toBe(true)
  expect(needsCommandArgument('<optional custom summarization instructions>')).toBe(false)
  expect(needsCommandArgument('[name]')).toBe(false)
  expect(needsCommandArgument('key=value')).toBe(false)
  expect(needsCommandArgument('')).toBe(false)
})

test('renders where a command of the CLI comes from', () => {
  const [item] = getCliMenuItems([command('review-pr', 'Review a pull request', 'user')], '')
  const rendered = renderSlashItem(item, true)
  expect(getText(rendered)).toBe('/review-pr|Review a pull request|(user)')
  const [builtin] = getSlashMenuItems(withPrompt('/attach'))
  expect(getText(renderSlashItem(builtin, false))).toBe('Attach file')
  const [rewind] = getSlashMenuItems(withPrompt('/rewind'))
  expect(getText(renderSlashItem(rewind, false))).toBe('Rewind|Code and conversation')
})

test('shows the section of an exact match once, before the other sections', () => {
  const items = getSlashMenuItems(withPrompt('/help', [command('help-me', 'Get help with a task')]))
  expect(items.map((item) => [item.id, item.section])).toEqual([
    ['help', 'Slash commands'],
    ['cli:help-me', 'Slash commands'],
    ['helpDocs', 'Support'],
  ])
})

test('renders the switch of the fast mode action', () => {
  const [off] = getSlashMenuItems(withPrompt('/fast'))
  const renderedOff = renderSlashItem(off, true)
  expect(renderedOff.node.ariaChecked).toBe(false)
  expect(renderedOff.children.at(-1)?.node.className).toBe('ClaudeModelSwitch')
  const [on] = getSlashMenuItems({ ...withPrompt('/fast'), selectedFastMode: true })
  const renderedOn = renderSlashItem(on, false)
  expect(renderedOn.node.ariaChecked).toBe(true)
  expect(renderedOn.children.at(-1)?.node.className).toBe('ClaudeModelSwitch ClaudeModelSwitchOn')
  // Items without a switch have no checked state.
  const [attach] = getSlashMenuItems(withPrompt('/attach'))
  expect(renderSlashItem(attach, false).node).not.toHaveProperty('ariaChecked')
})
