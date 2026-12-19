// cspell:ignore Sidechain

import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { getActiveUuids } from '../src/parts/GetActiveUuids/GetActiveUuids.ts'
import { getProjectFolderName, isProjectFolder } from '../src/parts/GetProjectFolderName/GetProjectFolderName.ts'
import { getPromptText } from '../src/parts/GetPromptText/GetPromptText.ts'
import { getRenameTitle } from '../src/parts/GetRenameTitle/GetRenameTitle.ts'
import { getSessionEntries } from '../src/parts/GetSessionEntries/GetSessionEntries.ts'
import { getGeneratedSessionTitle, getSessionTitle } from '../src/parts/GetSessionTitle/GetSessionTitle.ts'
import { listSessions, maximumSummaryBytes, readSession, readSessionTitle } from '../src/parts/ListSessions/ListSessions.ts'
import { MockClaudeRunner } from '../src/parts/MockClaudeRunner/MockClaudeRunner.ts'
import { parseTranscript } from '../src/parts/ParseTranscript/ParseTranscript.ts'

// Transcript lines in the format of ~/.claude/projects/<folder>/<session>.jsonl
// of claude 2.1.

const prompt = (
  uuid: string,
  parentUuid: string | null,
  content: unknown,
  extra: Readonly<Record<string, unknown>> = {},
): Record<string, unknown> => ({
  isSidechain: false,
  message: { content, role: 'user' },
  parentUuid,
  sessionId: 'session-1',
  timestamp: '2026-12-01T10:00:00.000Z',
  type: 'user',
  uuid,
  ...extra,
})

const assistant = (uuid: string, parentUuid: string, messageId: string, content: readonly unknown[]): Record<string, unknown> => ({
  isSidechain: false,
  message: { content, id: messageId, role: 'assistant' },
  parentUuid,
  sessionId: 'session-1',
  timestamp: '2026-12-01T10:00:01.000Z',
  type: 'assistant',
  uuid,
})

const text = (value: string): Record<string, unknown> => ({
  text: value,
  type: 'text',
})

const toolUse = (id: string, name: string): Record<string, unknown> => ({
  id,
  input: { pattern: '*.ts' },
  name,
  type: 'tool_use',
})

const toolResult = (uuid: string, parentUuid: string, toolUseId: string, content: string): Record<string, unknown> =>
  prompt(uuid, parentUuid, [{ content, tool_use_id: toolUseId, type: 'tool_result' }])

const promptText = (content: unknown, extra: Readonly<Record<string, unknown>> = {}): string => getPromptText(prompt('1', null, content, extra))

const notFoundRegex = /The Claude session missing-session was not found/
const invalidIdRegex = /Invalid Claude session id/
const mockNotFoundRegex = /was not found/

const toText = (records: readonly unknown[]): string => records.map((record) => JSON.stringify(record)).join('\n')

void test('names project folders like the Claude CLI', () => {
  assert.equal(getProjectFolderName('/home/user/my project.v2'), '-home-user-my-project-v2')
  assert.equal(getProjectFolderName('C:\\Users\\me\\app'), 'C--Users-me-app')
  assert.equal(isProjectFolder('-home-user-app', '-home-user-app'), true)
  assert.equal(isProjectFolder('-home-user-app2', '-home-user-app'), false)
  const long = `-${'a'.repeat(250)}`
  assert.equal(isProjectFolder(`${long.slice(0, 200)}-1x2y3z`, long), true)
})

void test('reads prompts, skipping messages the CLI added', () => {
  assert.equal(promptText('Fix the build'), 'Fix the build')
  const withOpenedFile = [text('<ide_opened_file>The user opened a.ts</ide_opened_file>'), text('Explain this')]
  assert.equal(promptText(withOpenedFile), 'Explain this')
  assert.equal(
    promptText('<command-message>init</command-message>\n<command-name>/init</command-name>\n<command-args>fast</command-args>'),
    '/init fast',
  )
  assert.equal(promptText('<bash-input>ls</bash-input>'), '!ls')
  assert.equal(promptText([{ source: {}, type: 'image' }]), '[Image]')
  assert.equal(getPromptText(toolResult('1', '0', 'tool-1', 'ok')), '')
  assert.equal(promptText('Caveat', { isMeta: true }), '')
  assert.equal(promptText('Summary', { isCompactSummary: true }), '')
  assert.equal(promptText('<local-command-stdout>ok</local-command-stdout>'), '')
  const interrupted = [text('[Request interrupted by user]')]
  assert.equal(promptText(interrupted), '')
})

void test('titles sessions like claude --resume', () => {
  const records = [prompt('1', null, 'First prompt\nwith details'), { aiTitle: 'Generated title', sessionId: 'session-1', type: 'ai-title' }]
  assert.equal(getSessionTitle(records), 'Generated title')
  assert.equal(getSessionTitle([...records, { customTitle: 'My name', sessionId: 'session-1', type: 'custom-title' }]), 'My name')
  assert.equal(getSessionTitle([prompt('1', null, 'First prompt')]), 'First prompt')
  // A session without a prompt, for example one that only saved a snapshot.
  assert.equal(getSessionTitle([{ type: 'file-history-snapshot' }, records[1]]), '')
})

void test('reads prompts with replies and tool calls', () => {
  const lines = [
    prompt('p1', null, 'Find the tests'),
    assistant('a1', 'p1', 'msg-1', [text('Searching.')]),
    assistant('a2', 'a1', 'msg-1', [toolUse('tool-1', 'Glob')]),
    // Parallel tool calls: each result links to its own tool call.
    assistant('a3', 'a2', 'msg-1', [toolUse('tool-2', 'Grep')]),
    toolResult('r2', 'a3', 'tool-2', 'no matches'),
    toolResult('r1', 'a2', 'tool-1', 'a.test.ts'),
    assistant('a4', 'r1', 'msg-2', [text('Found a.test.ts.')]),
    prompt('p2', 'a4', 'Thanks'),
    assistant('a5', 'p2', 'msg-3', [text('You are welcome.')]),
  ]
  // The last line is still being written by the CLI.
  const records = parseTranscript(`${toText(lines)}\n{"type":"assistant","message":`)
  const entries = getSessionEntries(records, 'session-1')
  assert.deepEqual(
    entries.map((entry) => entry.prompt),
    ['Find the tests', 'Thanks'],
  )
  assert.deepEqual(entries[0].blocks, [
    { text: 'Searching.', type: 'text' },
    {
      id: 'tool-1',
      input: '{"pattern":"*.ts"}',
      name: 'Glob',
      result: 'a.test.ts',
      status: 'done',
      type: 'tool',
    },
    {
      id: 'tool-2',
      input: '{"pattern":"*.ts"}',
      name: 'Grep',
      result: 'no matches',
      status: 'done',
      type: 'tool',
    },
    { text: 'Found a.test.ts.', type: 'text' },
  ])
  assert.equal(entries[0].id, 'session-p1')
  assert.equal(entries[0].promptId, 'p1')
  assert.equal(entries[0].messageId, 'a4')
  assert.equal(entries[0].sessionId, 'session-1')
  assert.equal(entries[0].status, 'completed')
  assert.equal(entries[0].createdAt, Date.parse('2026-12-01T10:00:00.000Z'))
  assert.equal(entries[1].output, 'You are welcome.')
})

void test('leaves out rewound messages and keeps messages before compacting', () => {
  const records = [
    prompt('p1', null, 'First'),
    assistant('a1', 'p1', 'msg-1', [text('One')]),
    // Rewound: the prompt was edited and sent again from a1.
    prompt('p2', 'a1', 'Old second'),
    assistant('a2', 'p2', 'msg-2', [text('Old reply')]),
    prompt('p3', 'a1', 'New second'),
    assistant('a3', 'p3', 'msg-3', [text('New reply')]),
    {
      logicalParentUuid: 'a3',
      parentUuid: null,
      subtype: 'compact_boundary',
      type: 'system',
      uuid: 'c1',
    },
    prompt('s1', 'c1', 'This session is being continued', {
      isCompactSummary: true,
    }),
    prompt('p4', 's1', 'Third'),
    assistant('a4', 'p4', 'msg-4', [text('Three')]),
  ]
  assert.deepEqual(
    getSessionEntries(records, 'session-1').map((entry) => [entry.prompt, entry.output]),
    [
      ['First', 'One'],
      ['New second', 'New reply'],
      ['Third', 'Three'],
    ],
  )
  assert.equal(getActiveUuids([{ type: 'summary' }]), undefined)
})

const createSessions = async (): Promise<{
  readonly configFolder: string
  readonly root: string
  readonly workspace: string
}> => {
  const root = await mkdtemp(join(tmpdir(), 'claude-sessions-'))
  const workspace = join(root, 'my project')
  await mkdir(workspace)
  const configFolder = join(root, 'config')
  const folder = join(configFolder, 'projects', getProjectFolderName(workspace))
  await mkdir(folder, { recursive: true })
  const write = async (sessionId: string, records: readonly unknown[], ageSeconds: number): Promise<void> => {
    const path = join(folder, `${sessionId}.jsonl`)
    await writeFile(path, `${toText(records)}\n`)
    const time = new Date(Date.now() - ageSeconds * 1000)
    await utimes(path, time, time)
  }
  await write('older-session', [prompt('p1', null, 'Older prompt'), assistant('a1', 'p1', 'msg-1', [text('Older reply')])], 600)
  await write('newer-session', [prompt('p1', null, 'Newer prompt'), { aiTitle: 'Newer title', type: 'ai-title' }], 60)
  await write('empty-session', [{ type: 'file-history-snapshot' }], 0)
  // A corrupt transcript, newer than the others, is skipped.
  const corruptPath = join(folder, 'corrupt-session.jsonl')
  await writeFile(corruptPath, '{"type":"user","message":\nnot json\n]]]\n')
  const corruptTime = new Date(Date.now() - 30 * 1000)
  await utimes(corruptPath, corruptTime, corruptTime)
  await writeFile(join(folder, 'notes.txt'), '')
  // Sessions of another folder.
  const other = join(configFolder, 'projects', '-other-project')
  await mkdir(other, { recursive: true })
  await writeFile(join(other, 'other-session.jsonl'), toText([prompt('p1', null, 'Other')]))
  return { configFolder, root, workspace }
}

void test('lists the saved sessions of the workspace folder, newest first', async () => {
  const { configFolder, root, workspace } = await createSessions()
  const options = { environmentVariables: { CLAUDE_CONFIG_DIR: configFolder } }
  try {
    const now = Date.now()
    const sessions = await listSessions(workspace, options, now)
    assert.deepEqual(
      sessions.map(({ sessionId, title }) => [sessionId, title]),
      [
        ['newer-session', 'Newer title'],
        ['older-session', 'Older prompt'],
      ],
    )
    assert.ok(sessions[0].ageMs >= 59_000 && sessions[0].ageMs < 120_000)
    assert.deepEqual(await listSessions(pathToFileURL(workspace).href, options, now), sessions)
    assert.deepEqual(await listSessions(join(root, 'missing'), options), [])
    assert.deepEqual(await listSessions('memfs:///workspace', options), [])
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

// Remote SSH hosts use posix paths, so a local folder can only stand in for a
// remote folder on posix systems.
const isWindows = process.platform === 'win32'

void test('lists the sessions of a remote workspace on the remote host', { skip: isWindows }, async () => {
  // The node process runs on the remote host, so the folder of a remote-ssh
  // uri is a path on this machine.
  const { configFolder, root, workspace } = await createSessions()
  const options = {
    environmentVariables: { CLAUDE_CONFIG_DIR: configFolder },
  }
  const uri = `remote-ssh://user@example.com${encodeURI(workspace)}`
  try {
    const sessions = await listSessions(uri, options)
    assert.deepEqual(
      sessions.map(({ sessionId }) => sessionId),
      ['newer-session', 'older-session'],
    )
    const entries = await readSession(uri, 'older-session', options)
    assert.deepEqual(
      entries.map((entry) => [entry.prompt, entry.output, entry.sessionId]),
      [['Older prompt', 'Older reply', 'older-session']],
    )
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('reads the title of large transcripts from their start and end', async () => {
  const { configFolder, root, workspace } = await createSessions()
  const folder = join(configFolder, 'projects', getProjectFolderName(workspace))
  const filler = assistant('a0', 'p1', 'msg-0', [text('x'.repeat(1000))])
  const fillerCount = Math.ceil(maximumSummaryBytes / 1000) + 10
  await writeFile(
    join(folder, 'large-session.jsonl'),
    [
      toText([prompt('p1', null, 'Large prompt')]),
      `${JSON.stringify(filler)}\n`.repeat(fillerCount),
      toText([{ customTitle: 'Large title', type: 'custom-title' }]),
    ].join('\n'),
  )
  try {
    const sessions = await listSessions(workspace, {
      environmentVariables: { CLAUDE_CONFIG_DIR: configFolder },
    })
    assert.equal(sessions.find(({ sessionId }) => sessionId === 'large-session')?.title, 'Large title')
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('rejects unknown and invalid session ids', async () => {
  const { configFolder, root, workspace } = await createSessions()
  const options = { environmentVariables: { CLAUDE_CONFIG_DIR: configFolder } }
  try {
    await assert.rejects(readSession(workspace, 'missing-session', options), notFoundRegex)
    await assert.rejects(readSession(workspace, '../other-session', options), invalidIdRegex)
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('mock runner lists and reads mock sessions', async () => {
  const runner = new MockClaudeRunner({
    sessions: [
      {
        ageMs: 120_000,
        lines: [prompt('p1', null, 'Mock prompt'), assistant('a1', 'p1', 'msg-1', [text('Mock reply')])],
        sessionId: 'mock-older',
      },
      {
        ageMs: 1000,
        lines: [JSON.stringify(prompt('p1', null, 'Newer mock'))],
        sessionId: 'mock-newer',
      },
      { lines: ['not json'], sessionId: 'mock-empty' },
    ],
  })
  assert.deepEqual(await runner.listSessions(), [
    { ageMs: 1000, sessionId: 'mock-newer', title: 'Newer mock' },
    { ageMs: 120_000, sessionId: 'mock-older', title: 'Mock prompt' },
  ])
  const entries = await runner.readSession('mock-older')
  assert.equal(entries[0].output, 'Mock reply')
  await assert.rejects(runner.readSession('unknown'), mockNotFoundRegex)
})

void test('the generated title of a session leaves out the first prompt', () => {
  const records = [prompt('p1', null, 'First prompt')]
  assert.equal(getGeneratedSessionTitle(records), '')
  assert.equal(getGeneratedSessionTitle([...records, { summary: 'Old summary', type: 'summary' }]), 'Old summary')
  assert.equal(
    getGeneratedSessionTitle([
      ...records,
      { aiTitle: 'First title', type: 'ai-title' },
      { aiTitle: 'Second title', type: 'ai-title' },
      { aiTitle: '  ', type: 'ai-title' },
    ]),
    'Second title',
  )
  assert.equal(
    getGeneratedSessionTitle([...records, { customTitle: 'Renamed', type: 'custom-title' }, { aiTitle: 'Generated', type: 'ai-title' }]),
    'Renamed',
  )
})

void test('reads the title that the CLI gave a session of the workspace folder', async () => {
  const { configFolder, root, workspace } = await createSessions()
  const options = { environmentVariables: { CLAUDE_CONFIG_DIR: configFolder } }
  try {
    assert.equal(await readSessionTitle(workspace, 'newer-session', options), 'Newer title')
    assert.equal(await readSessionTitle(pathToFileURL(workspace).href, 'newer-session', options), 'Newer title')
    // Without a generated title, the extension shows the first prompt.
    assert.equal(await readSessionTitle(workspace, 'older-session', options), '')
    // A new session may not be written yet.
    assert.equal(await readSessionTitle(workspace, 'missing-session', options), '')
    assert.equal(await readSessionTitle(join(root, 'missing'), 'newer-session', options), '')
    await assert.rejects(readSessionTitle(workspace, '../other-session', options), invalidIdRegex)
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('mock runner reads the titles of mock sessions and of sessions it ran', async () => {
  const runner = new MockClaudeRunner({
    aiTitle: 'Add multiply',
    sessionId: 'mock-run-session',
    sessions: [
      {
        lines: [prompt('p1', null, 'Saved prompt'), { aiTitle: 'Saved title', type: 'ai-title' }],
        sessionId: 'mock-titled',
      },
      { lines: [prompt('p1', null, 'Untitled prompt')], sessionId: 'mock-untitled' },
    ],
  })
  assert.equal(await runner.getSessionTitle('mock-titled'), 'Saved title')
  // Saved sessions that the mock CLI did not run keep their own transcript.
  assert.equal(await runner.getSessionTitle('mock-untitled'), '')
  // The CLI has not named a session before its first prompt.
  assert.equal(await runner.getSessionTitle('mock-run-session'), '')
  const started = runner.start({ cwd: '', prompt: 'Add a multiply function', sessionId: '' })
  let snapshot = await runner.read(started.id, started.version)
  while (snapshot.status === 'running') {
    snapshot = await runner.read(started.id, snapshot.version)
  }
  assert.equal(snapshot.status, 'completed')
  assert.equal(snapshot.sessionId, 'mock-run-session')
  assert.equal(await runner.getSessionTitle('mock-run-session'), 'Add multiply')
  assert.equal(await runner.getSessionTitle('unknown'), '')
  runner.stopAll()
  // Without an aiTitle, sessions of the mock CLI have no title.
  const untitled = new MockClaudeRunner({ sessionId: 'mock-plain' })
  const run = untitled.start({ cwd: '', prompt: 'Hello', sessionId: '' })
  let result = await untitled.read(run.id, run.version)
  while (result.status === 'running') {
    result = await untitled.read(run.id, result.version)
  }
  assert.equal(await untitled.getSessionTitle('mock-plain'), '')
  untitled.stopAll()
})

void test('reads the name of a /rename prompt', () => {
  assert.equal(getRenameTitle('/rename Multiply helper'), 'Multiply helper')
  assert.equal(getRenameTitle('  /rename   Multiply helper  \nmore'), 'Multiply helper')
  assert.equal(getRenameTitle('/rename'), '')
  assert.equal(getRenameTitle('/rename   '), '')
  assert.equal(getRenameTitle('/renamed chat'), '')
  assert.equal(getRenameTitle('Please /rename this'), '')
})

void test('mock runner uses the name of /rename as the session title', async () => {
  const runner = new MockClaudeRunner({ aiTitle: 'Add multiply', sessionId: 'mock-renamed' })
  const runPrompt = async (prompt: string, sessionId: string): Promise<void> => {
    const started = runner.start({ cwd: '', prompt, sessionId })
    let snapshot = await runner.read(started.id, started.version)
    while (snapshot.status === 'running') {
      snapshot = await runner.read(started.id, snapshot.version)
    }
  }
  await runPrompt('Add a multiply function', '')
  assert.equal(await runner.getSessionTitle('mock-renamed'), 'Add multiply')
  await runPrompt('/rename Multiply helper', 'mock-renamed')
  assert.equal(await runner.getSessionTitle('mock-renamed'), 'Multiply helper')
  runner.stopAll()
})
