import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { findPromptCommand } from '../src/parts/FindPromptCommand/FindPromptCommand.ts'
import { getCliMenuItems } from '../src/parts/GetCliMenuItems/GetCliMenuItems.ts'
import { getExportFileName } from '../src/parts/GetExportFileName/GetExportFileName.ts'
import { getRewindItems } from '../src/parts/GetRewindItems/GetRewindItems.ts'
import { getSessionText } from '../src/parts/GetSessionText/GetSessionText.ts'
import { getSlashMenuItems } from '../src/parts/GetSlashMenuItems/GetSlashMenuItems.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { helpDocsUrl, reportProblemUrl, slashCommands } from '../src/parts/SlashCommands/SlashCommands.ts'

const createTurn = (id: string, prompt: string, overrides: Partial<ClaudeEntry> = {}): ClaudeEntry => ({
  blocks: [{ text: `Reply to ${prompt}`, type: 'text' }],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt,
  rateLimit: null,
  status: 'completed',
  ...overrides,
})

const createTurnWithIds = (id: string, prompt: string): ClaudeEntry =>
  createTurn(id, prompt, { messageId: `${id}-reply`, promptId: `${id}-prompt`, sessionId: 'session-1' })

const getMenuIds = (prompt: string): readonly string[] => getSlashMenuItems({ ...createInitialState(), prompt }).map((item) => item.id)

test('groups the actions in the sections of the Claude Code VS Code extension', () => {
  const sections = [...new Set(slashCommands.map((command) => command.section))]
  expect(sections).toStrictEqual(['Context', 'Session', 'Model', 'Customize', 'Settings', 'Account', 'Support', 'Slash commands'])
})

test('lists some actions only for a typed query', () => {
  expect(getMenuIds('/')).not.toContain('newChat')
  expect(getMenuIds('/')).not.toContain('resumeSession')
  expect(getMenuIds('/')).not.toContain('help')
  expect(getMenuIds('/new')).toStrictEqual(['newChat'])
  expect(getMenuIds('/resume')).toStrictEqual(['resumeSession'])
  expect(getMenuIds('/help')).toStrictEqual(['help', 'helpDocs'])
})

test('puts the action whose CLI command is the query first', () => {
  expect(getMenuIds('/help')[0]).toBe('help')
  expect(getMenuIds('/help')).toContain('helpDocs')
  expect(getMenuIds('/docs')).toStrictEqual(['helpDocs'])
})

test('runs an action for a prompt of a command of the CLI that it replaces', () => {
  expect(findPromptCommand('/usage')?.id).toBe('accountUsage')
  expect(findPromptCommand('/status')?.id).toBe('status')
  expect(findPromptCommand('/clear')?.id).toBe('clear')
  expect(findPromptCommand('/export')?.id).toBe('exportSession')
  expect(findPromptCommand('/help')?.id).toBe('help')
  expect(findPromptCommand('/memory')?.id).toBe('instructions')
  expect(findPromptCommand('/hooks')?.id).toBe('hooks')
  expect(findPromptCommand('/mcp')?.id).toBe('mcpServers')
  expect(findPromptCommand('/context')?.id).toBe('contextUsage')
  expect(findPromptCommand('/resume')?.id).toBe('resumeSession')
  expect(findPromptCommand('/effort')?.id).toBe('effort')
  expect(findPromptCommand('/effort high')).toBeUndefined()
  expect(findPromptCommand('/compact')).toBeUndefined()
  expect(findPromptCommand('/copy')).toBeUndefined()
  expect(findPromptCommand('/export notes.txt')).toBeUndefined()
  expect(findPromptCommand('copy')).toBeUndefined()
})

test('runs an action for an alias of the command of the CLI that it replaces', () => {
  const commands = [
    { aliases: ['cost', 'stats'], argumentHint: '', description: '', name: 'usage', source: '' },
    { aliases: ['reset', 'new'], argumentHint: '', description: '', name: 'clear', source: '' },
    { aliases: ['summarize'], argumentHint: '', description: '', name: 'compact', source: '' },
  ]
  expect(findPromptCommand('/cost', commands)?.id).toBe('accountUsage')
  expect(findPromptCommand('/stats', commands)?.id).toBe('accountUsage')
  expect(findPromptCommand('/reset', commands)?.id).toBe('clear')
  expect(findPromptCommand('/usage', commands)?.id).toBe('accountUsage')
  // An alias of a command that no action replaces is sent to the CLI.
  expect(findPromptCommand('/summarize', commands)).toBeUndefined()
  expect(findPromptCommand('/cost now', commands)).toBeUndefined()
  expect(findPromptCommand('cost', commands)).toBeUndefined()
  // Without the commands of the CLI, its aliases are unknown.
  expect(findPromptCommand('/cost')).toBeUndefined()
})

test('leaves out the commands of the CLI that an action replaces', () => {
  const commands = ['export', 'help', 'memory', 'resume', 'compact'].map((name) => ({
    aliases: [],
    argumentHint: '',
    description: '',
    name,
    source: '',
  }))
  expect(getCliMenuItems(commands, '').map((item) => item.id)).toStrictEqual(['cli:compact'])
})

test('exports the chat as plain text', () => {
  const entries = [
    createTurn('turn-1', 'Explain\nthis', {
      attachments: ['src/main.ts'],
      blocks: [
        { text: 'Let me look.', type: 'text' },
        { id: 'tool-1', input: '{"file_path":"src/main.ts"}', name: 'Read', result: 'code', status: 'done', type: 'tool' },
        { parentToolUseId: 'tool-1', text: 'Subagent text', type: 'text' },
        { text: 'It prints hello.', type: 'text' },
      ],
    }),
    createTurn('turn-2', 'Again', { blocks: [], error: 'Claude Code exited with code 1.' }),
  ]
  expect(getSessionText(entries)).toBe(
    [
      '> Explain',
      '> this',
      '>',
      '> @src/main.ts',
      '',
      'Let me look.',
      '',
      '⏺ Read(src/main.ts)',
      '',
      'It prints hello.',
      '',
      '> Again',
      '',
      'Error: Claude Code exited with code 1.',
      '',
    ].join('\n'),
  )
  expect(getSessionText([])).toBe('')
})

test('names the exported file after the local time', () => {
  const date = new Date(2026, 11, 8, 9, 5, 1)
  expect(getExportFileName(date)).toBe('claude-session-2026-12-08-090501.txt')
  expect(getExportFileName(date, 2)).toBe('claude-session-2026-12-08-090501-2.txt')
})

test('links to the documentation and the issues of the extension', () => {
  expect(helpDocsUrl).toBe('https://code.claude.com/docs/en/overview')
  expect(reportProblemUrl).toBe('https://github.com/lvce-editor/codex/issues/new')
})

test('offers the earlier prompts to rewind to, newest first', () => {
  const entries = [createTurnWithIds('turn-1', 'First'), createTurnWithIds('turn-2', 'Second'), createTurn('turn-3', 'Third')]
  expect(getRewindItems(entries, false)).toStrictEqual([
    { action: 'fork', description: 'Conversation', label: 'Third', value: 'turn-3' },
    { action: 'forkAndRewind', description: 'Code and conversation', label: 'Second', value: 'turn-2' },
    { action: 'forkAndRewind', description: 'Code and conversation', label: 'First', value: 'turn-1' },
  ])
  expect(getRewindItems(entries, true)).toStrictEqual([])
  expect(getRewindItems([], false)).toStrictEqual([])
})
