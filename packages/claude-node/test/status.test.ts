/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type { ChildProcessWithoutNullStreams } from 'node:child_process'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { afterEach, test } from 'node:test'
import type { ExecutableResolution, MockClaudeData } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { ClaudeRunner } from '../src/claudeClient.ts'
import { getMcpStatusRequest } from '../src/parts/GetMcpStatusRequest/GetMcpStatusRequest.ts'
import { getMockControlRequestOutput } from '../src/parts/GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { getControlResult, parseInitializeStatus, parseMcpStatus } from '../src/parts/GetStatusResponse/GetStatusResponse.ts'
import { MockClaudeRunner } from '../src/parts/MockClaudeRunner/MockClaudeRunner.ts'

const missingCliRegex = /Could not find the Claude CLI/

const slackRegex = /"slack"/

const runners = new Set<ClaudeRunner>()

afterEach(() => {
  for (const runner of runners) {
    runner.stopAll()
  }
  runners.clear()
})

const spawnNode = (code: string): ChildProcessWithoutNullStreams => spawn(process.execPath, ['-e', code], { stdio: ['pipe', 'pipe', 'pipe'] })

const createFakeCliRunner = (code: string, calls: { args: readonly string[]; env: NodeJS.ProcessEnv | undefined }[] = []): ClaudeRunner => {
  const runner = new ClaudeRunner({
    resolveExecutable: (executable): ExecutableResolution => ({
      command: executable,
      directory: undefined,
    }),
    spawn: (_command, arguments_, options): ChildProcessWithoutNullStreams => {
      calls.push({ args: arguments_, env: options.env })
      return spawnNode(code)
    },
  })
  runners.add(runner)
  return runner
}

const createProcessRunner = (data: Readonly<MockClaudeData>): ClaudeRunner => {
  const runner = new ClaudeRunner()
  runner.useMockData(data)
  runners.add(runner)
  return runner
}

// A fake CLI that answers control requests line by line like claude 2.1.353:
// its claude.ai connector is pending for the first two mcp_status requests.
const answeringCli = `
const { createInterface } = require('node:readline')
let mcpRequests = 0
const write = (requestId, response) => process.stdout.write(JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: requestId, response } }) + '\\n')
createInterface({ input: process.stdin }).on('line', (line) => {
  const event = JSON.parse(line)
  if (event.request.subtype === 'initialize') {
    write(event.request_id, {
      commands: [],
      claude_code_version: '2.1.353',
      models: [{ value: 'default', resolvedModel: 'claude-opus-5-5', displayName: 'Default (recommended)' }, { value: 'haiku', resolvedModel: 'claude-haiku-5-5' }],
      account: { email: 'someone@example.com' },
    })
  } else if (event.request.subtype === 'mcp_status') {
    mcpRequests++
    if (mcpRequests === 1) {
      write(event.request_id, { mcpServers: [], connectorsPending: true })
    } else {
      write(event.request_id, { mcpServers: [
        { name: 'github', status: 'connected', tools: [] },
        { name: 'claude.ai Claude Docs', status: mcpRequests === 2 ? 'pending' : 'connected' },
      ] })
    }
  }
})
`

void test('reads the version and models of the initialize response of claude 2.1.353', () => {
  assert.deepEqual(
    parseInitializeStatus({
      claude_code_version: '2.1.353',
      models: [
        { displayName: 'Default (recommended)', resolvedModel: 'claude-opus-5-5', value: 'default' },
        { resolvedModel: 'claude-fable-5-2', value: 'fable' },
        { value: 'broken' },
        'not a model',
      ],
    }),
    {
      models: [
        { resolvedModel: 'claude-opus-5-5', value: 'default' },
        { resolvedModel: 'claude-fable-5-2', value: 'fable' },
      ],
      version: '2.1.353',
    },
  )
  assert.deepEqual(parseInitializeStatus({}), { models: [], version: '' })
})

void test('reads the MCP servers of the mcp_status response', () => {
  assert.deepEqual(parseMcpStatus({ connectorsPending: true, mcpServers: [] }), { pending: true, servers: [] })
  assert.deepEqual(
    parseMcpStatus({
      mcpServers: [{ name: 'github', status: 'connected' }, { name: 'slack', status: 'pending' }, { name: 'docs' }, { status: 'failed' }],
    }),
    {
      pending: true,
      servers: [
        { name: 'github', status: 'connected' },
        { name: 'slack', status: 'pending' },
        { name: 'docs', status: 'unknown' },
      ],
    },
  )
  assert.deepEqual(parseMcpStatus({ mcpServers: [{ name: 'github', status: 'failed' }] }), {
    pending: false,
    servers: [{ name: 'github', status: 'failed' }],
  })
})

void test('finds the control response of a request', () => {
  const success = { response: { request_id: 'a', response: { value: 1 }, subtype: 'success' }, type: 'control_response' }
  assert.deepEqual(getControlResult(success, 'a'), { error: '', response: { value: 1 } })
  assert.equal(getControlResult(success, 'b'), undefined)
  assert.equal(getControlResult({ type: 'system' }, 'a'), undefined)
  assert.deepEqual(getControlResult({ response: { error: 'Unknown request', request_id: 'a', subtype: 'error' }, type: 'control_response' }, 'a'), {
    error: 'Unknown request',
    response: {},
  })
})

void test('reads the status of the Claude CLI until its MCP servers connect', async () => {
  const calls: { args: readonly string[]; env: NodeJS.ProcessEnv | undefined }[] = []
  const runner = createFakeCliRunner(answeringCli, calls)

  const report = await runner.getStatus({ cwd: '', environmentVariables: { CLAUDE_CONFIG_DIR: '/tmp/claude-config' } }, 10_000, 5000, 10)

  assert.deepEqual(report, {
    error: '',
    mcpServers: [
      { name: 'github', status: 'connected' },
      { name: 'claude.ai Claude Docs', status: 'connected' },
    ],
    models: [
      { resolvedModel: 'claude-opus-5-5', value: 'default' },
      { resolvedModel: 'claude-haiku-5-5', value: 'haiku' },
    ],
    version: '2.1.353',
  })
  // The CLI answers without asking the model or saving a session.
  assert.deepEqual(calls[0]?.args, ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--no-session-persistence'])
  assert.equal(calls[0]?.env?.CLAUDE_CONFIG_DIR, '/tmp/claude-config')
})

void test('shows MCP servers that do not connect in time as pending', async () => {
  const runner = createFakeCliRunner(answeringCli)

  const report = await runner.getStatus({ cwd: '' }, 10_000, 0, 10)

  assert.equal(report.error, '')
  assert.equal(report.version, '2.1.353')
  assert.deepEqual(report.mcpServers, [])
})

void test('reports the status of a Claude CLI without the mcp_status request', async () => {
  const code = `
const { createInterface } = require('node:readline')
createInterface({ input: process.stdin }).on('line', (line) => {
  const event = JSON.parse(line)
  const response = event.request.subtype === 'initialize'
    ? { subtype: 'success', request_id: event.request_id, response: { claude_code_version: '2.1.300' } }
    : { subtype: 'error', request_id: event.request_id, error: 'Unsupported control request subtype: mcp_status' }
  process.stdout.write(JSON.stringify({ type: 'control_response', response }) + '\\n')
})
`
  const runner = createFakeCliRunner(code)

  assert.deepEqual(await runner.getStatus({ cwd: '' }), { error: '', mcpServers: [], models: [], version: '2.1.300' })
})

void test('reports a Claude CLI that does not report its status', async () => {
  let code =
    'process.stdin.resume(); process.stdin.on("end", () => { process.stderr.write("unknown request\\n"); process.exit(1) }); setTimeout(() => process.exit(1), 50)'
  const failing = createFakeCliRunner(code)

  assert.deepEqual(await failing.getStatus({ cwd: '' }), {
    error: 'The Claude CLI did not report its status.',
    mcpServers: [],
    models: [],
    version: '',
  })

  // A CLI that never answers is stopped.
  code = 'setInterval(() => {}, 1000)'
  const hanging = createFakeCliRunner(code)
  const hangingReport = await hanging.getStatus({ cwd: '' }, 100)
  assert.equal(hangingReport.error, 'The Claude CLI did not report its status.')

  // An error response to the initialize request is shown.
  const errorCode = `
const { createInterface } = require('node:readline')
createInterface({ input: process.stdin }).on('line', (line) => {
  const event = JSON.parse(line)
  process.stdout.write(JSON.stringify({ type: 'control_response', response: { subtype: 'error', request_id: event.request_id, error: 'Not logged in' } }) + '\\n')
})
`
  const erroring = createFakeCliRunner(errorCode)
  const errorReport = await erroring.getStatus({ cwd: '' })
  assert.equal(errorReport.error, 'Not logged in')

  const missing = new ClaudeRunner()
  missing.useMockData({ notInstalled: true })
  runners.add(missing)
  const missingReport = await missing.getStatus({ cwd: '' })
  assert.match(missingReport.error, missingCliRegex)
})

void test('the mock CLI answers the status requests like the Claude CLI', async () => {
  const data: MockClaudeData = {
    defaultModel: 'claude-opus-5-5',
    mcpServers: [
      { name: 'github', status: 'connected' },
      { name: 'slack', status: 'failed' },
    ],
    version: '2.1.353',
  }
  const expected = {
    error: '',
    mcpServers: [
      { name: 'github', status: 'connected' },
      { name: 'slack', status: 'failed' },
    ],
    models: [{ resolvedModel: 'claude-opus-5-5', value: 'default' }],
    version: '2.1.353',
  }
  assert.deepEqual(await createProcessRunner(data).getStatus({ cwd: '' }), expected)
  assert.deepEqual(await new MockClaudeRunner(data).getStatus(), expected)
  assert.deepEqual(await createProcessRunner({}).getStatus({ cwd: '' }), { error: '', mcpServers: [], models: [], version: '' })
  assert.equal(getMockControlRequestOutput(data, 'not json'), undefined)
  assert.match(getMockControlRequestOutput(data, getMcpStatusRequest('a')) || '', slackRegex)
  const missingReport = await new MockClaudeRunner({ notInstalled: true }).getStatus()
  assert.match(missingReport.error, missingCliRegex)
})
