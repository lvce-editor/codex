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
  command('effort', 'Set effort level for model usage', '', '[low|medium|high|max|auto]'),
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

test('lists every command for a bare slash and filters by the query', () => {
  expect(getSlashMenuItems(withPrompt('/')).map((item) => item.id)).toEqual([
    'attachFile',
    'mentionFile',
    'rewind',
    'exportSession',
    'bookmarks',
    'clear',
    'switchModel',
    'effort',
    'accountUsage',
    'modes',
    'instructions',
    'browseCommands',
    'generalConfig',
    'helpDocs',
    'reportProblem',
  ])
  expect(getSlashMenuItems(withPrompt('/mod')).map((item) => item.id)).toEqual(['switchModel', 'modes'])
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
    'Attach file…',
    'Mention file from this project…',
    'Rewind',
    'Export session',
    'Bookmarks',
    'Clear session',
    'Switch model',
    'Effort',
    'Account & usage',
    'Modes',
    'Instructions',
    'Slash commands',
    'General config',
    'View help docs',
    'Report a problem',
    '/compact',
    '/remote-control',
    '/model',
    '/morning',
    '/fast',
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
    'modes',
    'cli:model',
    'cli:morning',
    'cli:remote-control',
    'cli:fast',
  ])
  expect(getSlashMenuItems(withPrompt('/COMP', cliCommands)).map((item) => item.id)).toEqual(['cli:compact'])
  expect(getSlashMenuItems(withPrompt('/zzz', cliCommands))).toEqual([])
})

test('shows a command once when the extension or the CLI lists it twice', () => {
  const items = getCliMenuItems([command('init', 'First'), command('init', 'Second'), command('clear'), command('usage')], '')
  expect(items.map((item) => [item.id, item.description])).toEqual([['cli:init', 'First']])
  expect(getSlashMenuItems(withPrompt('/clear', cliCommands)).map((item) => item.id)).toEqual(['clear'])
  expect(getSlashMenuItems(withPrompt('/usage', cliCommands)).map((item) => item.id)).toEqual(['accountUsage'])
  // Selecting /effort opens the effort picker, not the /effort command of the CLI.
  expect(getSlashMenuItems(withPrompt('/effort', cliCommands)).map((item) => item.id)).toEqual(['effort'])
})

test('shows only the actions of the extension without commands of the CLI', () => {
  expect(getSlashMenuItems(withPrompt('/', [])).map((item) => item.id)).toEqual([
    'attachFile',
    'mentionFile',
    'rewind',
    'exportSession',
    'bookmarks',
    'clear',
    'switchModel',
    'effort',
    'accountUsage',
    'modes',
    'instructions',
    'browseCommands',
    'generalConfig',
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
  expect(getText(renderSlashItem(builtin, false))).toBe('Attach file…|Attach a workspace file to the next prompt')
})
