// cspell:ignore ultracode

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
import { isSlashNoMatch } from '../src/parts/IsSlashNoMatch/IsSlashNoMatch.ts'
import { isTypedSlashItem } from '../src/parts/IsTypedSlashItem/IsTypedSlashItem.ts'
import { moveSlashSelection } from '../src/parts/MoveSlashSelection/MoveSlashSelection.ts'
import { needsCommandArgument } from '../src/parts/NeedsCommandArgument/NeedsCommandArgument.ts'
import { renderSlashItem } from '../src/parts/RenderSlashItem/RenderSlashItem.ts'
import { renderSlashMenu } from '../src/parts/RenderSlashMenu/RenderSlashMenu.ts'
import { replaceSlashQuery } from '../src/parts/ReplaceSlashQuery/ReplaceSlashQuery.ts'

const withPrompt = (prompt: string, cliCommands: readonly CliCommand[] = []): ClaudeViewState => ({
  ...createInitialState(),
  cliCommands,
  prompt,
})

const command = (name: string, description = '', source = '', argumentHint = '', aliases: readonly string[] = []): CliCommand => ({
  aliases,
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
  command('review-pr', 'Review a pull request', 'user'),
  // The actions of the extension replace these commands of the CLI.
  command('fast', 'Toggle fast mode'),
  command('clear', 'Start a new session with empty context'),
  command('usage', 'Show session cost and plan usage'),
  command('effort', 'Set effort level for model usage', '', '[low|medium|high|max|auto]'),
]

// The text of a node and of its children, such as the highlighted parts of a label.
const getNodeText = (tree: TreeNode): string => (tree.node.text === undefined ? tree.children.map(getNodeText).join('') : String(tree.node.text))

// The texts of the spans of an item, separated by |.
const getText = (tree: TreeNode): string => tree.children.map(getNodeText).join('|')

// The highlighted parts of the label of an item.
const getHighlights = (tree: TreeNode): readonly string[] => {
  const label = tree.children.find((child) => child.node.className === 'ClaudeSlashItemLabel')
  return (label?.children ?? []).filter((child) => child.node.className === 'ClaudeSlashItemLabelMatch').map(getNodeText)
}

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
  expect(getSlashMenuItems(withPrompt('hello /mod', cliCommands)).map((item) => item.id)).toStrictEqual([
    'cli:model',
    'switchModel',
    'fastMode',
    'modes',
  ])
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
  expect(getSlashMenuItems(withPrompt('/')).map((item) => item.id)).toStrictEqual([
    'attachFile',
    'mentionFile',
    'rewind',
    'bookmarks',
    'exportSession',
    'clear',
    'openInTerminal',
    'switchModel',
    'effort',
    'thinking',
    'ultracode',
    'fastMode',
    'modes',
    'mcpServers',
    'hooks',
    'managePlugins',
    'browseCommands',
    'status',
    'instructions',
    'outputStyle',
    'generalConfig',
    'accountUsage',
    'helpDocs',
    'reportProblem',
    'feedback',
  ])
  expect(getSlashMenuItems(withPrompt('/mod')).map((item) => item.id)).toStrictEqual(['switchModel', 'fastMode', 'modes'])
  expect(getSlashMenuItems(withPrompt('/file')).map((item) => item.id)).toStrictEqual(['attachFile', 'mentionFile'])
  // The Context window action matches /usage by its id, after Account and
  // usage, and /usa still selects Account and usage.
  expect(getSlashMenuItems(withPrompt('/usage')).map((item) => item.id)).toStrictEqual(['accountUsage', 'contextUsage'])
  expect(getSlashMenuItems(withPrompt('/usa')).map((item) => item.id)).toStrictEqual(['accountUsage', 'contextUsage'])
  expect(getSlashMenuItems(withPrompt('/context')).map((item) => item.id)).toStrictEqual(['contextUsage'])
  // Like in the Claude Code VS Code extension, Status is in the Customize
  // section.
  expect(getSlashMenuItems(withPrompt('/status')).map((item) => [item.id, item.section])).toStrictEqual([['status', 'Customize']])
  expect(getSlashMenuItems(withPrompt('/clear')).map((item) => item.id)).toStrictEqual(['clear'])
  expect(getSlashMenuItems(withPrompt('/zzz'))).toStrictEqual([])
  expect(getSlashMenuItems(withPrompt('hello'))).toStrictEqual([])
})

test('stays closed for a dismissed prompt until the prompt changes', () => {
  const state = {
    ...withPrompt('/mo'),
    slashMenu: { dismissedPrompt: '/mo', openedByButton: false, selectedIndex: 0 },
  }
  expect(getSlashMenuItems(state)).toStrictEqual([])
  expect(isSlashMenuOpen(state)).toBe(false)
  expect(isSlashMenuOpen({ ...state, prompt: '/mod' })).toBe(true)
})

test('shows No matching commands for a typed command without matches', () => {
  expect(isSlashNoMatch(withPrompt('/zzz', cliCommands))).toBe(true)
  expect(isSlashMenuOpen(withPrompt('/zzz', cliCommands))).toBe(true)
  // A bare slash and a query with matches list the commands.
  expect(isSlashNoMatch(withPrompt('/', cliCommands))).toBe(false)
  expect(isSlashNoMatch(withPrompt('/mod', cliCommands))).toBe(false)
  // A space after the query, or a slash in the middle of text, closes the menu.
  expect(isSlashNoMatch(withPrompt('/zzz ', cliCommands))).toBe(false)
  expect(isSlashMenuOpen(withPrompt('/zzz ', cliCommands))).toBe(false)
  expect(isSlashNoMatch(withPrompt('hello /zzz', cliCommands))).toBe(false)
  expect(isSlashMenuOpen(withPrompt('hello /zzz', cliCommands))).toBe(false)
  expect(isSlashNoMatch(withPrompt(' /zzz', cliCommands))).toBe(false)
  expect(isSlashNoMatch(withPrompt('src/zzz', cliCommands))).toBe(false)
})

test('closes No matching commands for a dismissed prompt and for other menus', () => {
  const state = { ...withPrompt('/zzz'), slashMenu: { dismissedPrompt: '/zzz', openedByButton: false, selectedIndex: 0 } }
  expect(isSlashNoMatch(state)).toBe(false)
  expect(isSlashMenuOpen(state)).toBe(false)
  expect(isSlashMenuOpen({ ...withPrompt('/zzz'), addMenu: { selectedIndex: 0, visible: true } })).toBe(false)
  expect(isSlashMenuOpen({ ...withPrompt('/zzz'), historyVisible: true })).toBe(false)
})

test('renders a single No matching commands row', () => {
  const nodes = renderSlashMenu(withPrompt('/zzz', cliCommands))
  expect(nodes).toHaveLength(1)
  const [menu] = nodes
  expect(menu.node.className).toBe('ClaudeMenu ClaudeSlashMenu')
  expect(menu.node.ariaActivedescendant).toBeUndefined()
  expect(menu.children).toHaveLength(1)
  const [row] = menu.children
  expect(row.node.className).toBe('ClaudeSlashNoMatch')
  expect(row.node.role).toBe('option')
  expect(row.node.ariaDisabled).toBe(true)
  expect(getText(row)).toBe('No matching commands')
  expect(renderSlashMenu(withPrompt('hello /zzz', cliCommands))).toStrictEqual([])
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
  expect(items.map((item) => item.label)).toStrictEqual([
    'Attach file',
    'Mention file from this project',
    'Rewind',
    'Bookmarks',
    'Export session',
    'Clear session',
    'Open Claude in Terminal',
    'Switch model',
    'Effort',
    'Thinking',
    'Ultracode',
    'Toggle fast mode',
    'Modes',
    'MCP servers',
    'Hooks',
    'Manage plugins',
    'Slash commands',
    'Status',
    'Instructions',
    'Output style',
    'Extension settings',
    'Account and usage',
    'View help docs',
    'Report a problem',
    'Feedback',
    '/compact',
    '/remote-control',
    '/model',
    '/morning',
    '/review-pr',
  ])
  expect(items.at(-1)).toStrictEqual({
    description: 'Review a pull request',
    id: 'cli:review-pr',
    label: '/review-pr',
    section: 'Slash commands',
    source: 'user',
  })
})

test('filters the commands of the CLI by name, then by description', () => {
  // The names of the commands come first, best matches first, then the labels
  // of the actions. The descriptions of the commands that contain the query come last.
  expect(getSlashMenuItems(withPrompt('/mo', cliCommands)).map((item) => item.id)).toStrictEqual([
    'cli:model',
    'cli:morning',
    'cli:remote-control',
    'switchModel',
    'fastMode',
    'modes',
    'mentionFile',
  ])
  // The Toggle fast mode action replaces /fast, so the description of /morning
  // is the match of a description.
  expect(getSlashMenuItems(withPrompt('/brief', cliCommands)).map((item) => item.id)).toStrictEqual(['cli:morning'])
  expect(getSlashMenuItems(withPrompt('/COMP', cliCommands)).map((item) => item.id)).toStrictEqual(['cli:compact'])
  expect(getSlashMenuItems(withPrompt('/zzz', cliCommands))).toStrictEqual([])
})

test('matches the characters of a query in order, not only next to each other', () => {
  expect(getSlashMenuItems(withPrompt('/rmc', cliCommands)).map((item) => item.id)).toStrictEqual(['cli:remote-control'])
  expect(getSlashMenuItems(withPrompt('/rmc', cliCommands))[0].matches).toStrictEqual([
    { end: 2, start: 1 },
    { end: 4, start: 3 },
    { end: 9, start: 8 },
  ])
})

test('sorts the actions and the commands of the CLI together by how well they match', () => {
  const items = getSlashMenuItems(withPrompt('/mo', cliCommands))
  expect(items.map((item) => item.label)).toStrictEqual([
    '/model',
    '/morning',
    '/remote-control',
    'Switch model',
    'Toggle fast mode',
    'Modes',
    'Mention file from this project',
  ])
})

test('highlights the characters of the label that match the query', () => {
  const [switchModel, fastMode, modes] = getSlashMenuItems(withPrompt('/mo'))
  expect(getHighlights(renderSlashItem(switchModel, false))).toStrictEqual(['mo'])
  expect(getHighlights(renderSlashItem(fastMode, false))).toStrictEqual(['mo'])
  expect(getHighlights(renderSlashItem(modes, false))).toStrictEqual(['Mo'])
  expect(getText(renderSlashItem(switchModel, false))).toBe('Switch model|Change the model')
  // Without a query no characters are highlighted.
  const [attachFile] = getSlashMenuItems(withPrompt('/'))
  expect(getHighlights(renderSlashItem(attachFile, false))).toStrictEqual([])
})

test('matches the labels of the actions only at the start of a word', () => {
  // "audit" is not a word of "Open Claude in Terminal", only letters spread over it.
  const items = getSlashMenuItems(withPrompt('/audit', [command('audit-docs', 'Review the docs')]))
  expect(items.map((item) => item.id)).toStrictEqual(['cli:audit-docs'])
})

test('matches the query regardless of its case', () => {
  expect(getSlashMenuItems(withPrompt('/MO', cliCommands)).map((item) => item.id)).toStrictEqual(
    getSlashMenuItems(withPrompt('/mo', cliCommands)).map((item) => item.id),
  )
  expect(getSlashMenuItems(withPrompt('/MO', cliCommands)).map((item) => item.matches)).toStrictEqual(
    getSlashMenuItems(withPrompt('/mo', cliCommands)).map((item) => item.matches),
  )
})

test('treats special characters of the query literally', () => {
  expect(getSlashMenuItems(withPrompt('/(', cliCommands))).toStrictEqual([])
  expect(getSlashMenuItems(withPrompt('/.*', cliCommands))).toStrictEqual([])
  expect(isSlashNoMatch(withPrompt('/(', cliCommands))).toBe(true)
})

test('shows a command once when the extension or the CLI lists it twice', () => {
  const items = getCliMenuItems([command('init', 'First'), command('init', 'Second'), command('clear'), command('usage')], '')
  expect(items.map((item) => [item.id, item.description])).toStrictEqual([['cli:init', 'First']])
  expect(getSlashMenuItems(withPrompt('/clear', cliCommands)).map((item) => item.id)).toStrictEqual(['clear'])
  expect(getSlashMenuItems(withPrompt('/usage', cliCommands)).map((item) => item.id)).toStrictEqual(['accountUsage', 'contextUsage'])
  expect(getSlashMenuItems(withPrompt('/fast', cliCommands)).map((item) => item.id)).toStrictEqual(['fastMode'])
  // Selecting /effort opens the effort picker, not the /effort command of the CLI.
  expect(getSlashMenuItems(withPrompt('/effort', cliCommands)).map((item) => item.id)).toStrictEqual(['effort'])
})

test('shows only the actions of the extension without commands of the CLI', () => {
  expect(getSlashMenuItems(withPrompt('/', [])).map((item) => item.id)).toStrictEqual([
    'attachFile',
    'mentionFile',
    'rewind',
    'bookmarks',
    'exportSession',
    'clear',
    'openInTerminal',
    'switchModel',
    'effort',
    'thinking',
    'ultracode',
    'fastMode',
    'modes',
    'mcpServers',
    'hooks',
    'managePlugins',
    'browseCommands',
    'status',
    'instructions',
    'outputStyle',
    'generalConfig',
    'accountUsage',
    'helpDocs',
    'reportProblem',
    'feedback',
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
  expect(items.map((item) => [item.id, item.section])).toStrictEqual([
    ['help', 'Slash commands'],
    ['cli:help-me', 'Slash commands'],
    ['helpDocs', 'Support'],
  ])
})

const aliasCommands: readonly CliCommand[] = [
  command('usage', 'Show session cost and plan usage', '', '', ['cost', 'stats']),
  command('status', 'Show Claude Code status'),
  command('skill-doctor', 'Audit skills'),
  command('doctor', 'Find unused skills versus their context cost', '', '', ['checkup']),
  command('feedback', 'Submit feedback', '', '', ['bug']),
  command('docx', 'Edit Word documents', 'claude.ai sync', '', ['anthropic-skills:docx']),
]

const getLabels = (prompt: string): readonly string[] => getSlashMenuItems(withPrompt(prompt, aliasCommands)).map((item) => item.label)

test('lists a command for an alias that starts with the query, with the alias', () => {
  expect(getLabels('/cost')).toStrictEqual(['/usage (cost)', '/doctor'])
  expect(getLabels('/check')).toStrictEqual(['/doctor (checkup)'])
  expect(getLabels('/anthropic-skills:d')).toStrictEqual(['/docx (anthropic-skills:docx)'])
  // A name that starts with the query comes before an alias. The Status action
  // replaces the /status command of the CLI.
  expect(getLabels('/stat')).toStrictEqual(['Status', '/usage (stats)'])
  // An alias only matches from its start.
  expect(getLabels('/heck')).toStrictEqual([])
})

test('lists a command that an action replaces only for an alias', () => {
  expect(getSlashMenuItems(withPrompt('/usage', aliasCommands)).map((item) => item.id)).toStrictEqual(['accountUsage', 'contextUsage'])
  expect(getSlashMenuItems(withPrompt('/cost', aliasCommands)).map((item) => item.id)).toStrictEqual(['cli:usage', 'cli:doctor'])
  // /bug is an action of its own, so /feedback is not listed for it.
  expect(getSlashMenuItems(withPrompt('/bug', aliasCommands)).map((item) => item.id)).toStrictEqual(['bugReport'])
})

test('runs on Enter only an item whose name or alias matches the query', () => {
  const isTyped = (prompt: string, id: string): boolean => {
    const item = getSlashMenuItems(withPrompt(prompt, aliasCommands)).find((candidate) => candidate.id === id)
    if (!item) {
      throw new Error(`${id} is not listed for ${prompt}`)
    }
    return isTypedSlashItem(item, aliasCommands, getSlashQuery(prompt) ?? '')
  }
  expect(isTyped('/cost', 'cli:usage')).toBe(true)
  expect(isTyped('/stat', 'status')).toBe(true)
  expect(isTyped('/doctor', 'cli:skill-doctor')).toBe(true)
  expect(isTyped('/attach', 'attachFile')).toBe(true)
  // /doctor only mentions "cost" in its description.
  expect(isTyped('/cost', 'cli:doctor')).toBe(false)
  // A command that the CLI no longer lists is not run.
  expect(isTypedSlashItem({ description: '', id: 'cli:gone', label: '/gone', section: 'Slash commands', source: '' }, aliasCommands, 'gone')).toBe(
    false,
  )
})
