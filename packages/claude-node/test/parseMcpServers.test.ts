import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getMcpStatusRequest } from '../src/parts/GetMcpStatusRequest/GetMcpStatusRequest.ts'
import { getMcpStatusResponse } from '../src/parts/GetMcpStatusResponse/GetMcpStatusResponse.ts'
import { maximumMcpServers, maximumMcpTools, parseMcpServers } from '../src/parts/ParseMcpServers/ParseMcpServers.ts'

// An mcp_status control response of Claude CLI 2.1.353 with a connected
// server, a server that failed to start and one that needs a login.
const mcpServers = [
  {
    config: { type: 'http', url: 'https://example.com/mcp' },
    name: 'github',
    scope: 'user',
    serverInfo: { name: 'GitHub', version: '1.2.0' },
    source: 'user',
    status: 'connected',
    tools: [{ annotations: { readOnly: false }, description: 'Create an issue\n  in a repository', name: 'create_issue' }, { name: 'list_issues' }],
    transport: 'http',
  },
  {
    config: { args: [], command: '/nonexistent/mcp-binary', type: 'stdio' },
    error: "ENOENT: no such file or directory, posix_spawn '/nonexistent/mcp-binary'",
    name: 'broken',
    scope: 'project',
    source: 'project',
    status: 'failed',
    transport: 'stdio',
  },
  { name: 'linear', scope: 'cloud', status: 'needs-auth' },
]

void test('reads the MCP servers of the mcp_status response', () => {
  assert.deepEqual(parseMcpServers(mcpServers), [
    {
      error: '',
      name: 'github',
      scope: 'user',
      status: 'connected',
      tools: [
        { description: 'Create an issue in a repository', name: 'create_issue' },
        { description: '', name: 'list_issues' },
      ],
      version: '1.2.0',
    },
    {
      error: "ENOENT: no such file or directory, posix_spawn '/nonexistent/mcp-binary'",
      name: 'broken',
      scope: 'project',
      status: 'failed',
      tools: [],
      version: '',
    },
    { error: '', name: 'linear', scope: 'cloud', status: 'needs-auth', tools: [], version: '' },
  ])
})

void test('skips malformed and repeated MCP servers and tools', () => {
  assert.deepEqual(parseMcpServers(undefined), [])
  assert.deepEqual(parseMcpServers({ name: 'github' }), [])
  assert.deepEqual(
    parseMcpServers([null, 'github', { status: 'connected' }, { name: '  ' }, { name: 'a', tools: [1, { name: '' }, { name: 'x' }] }, { name: 'a' }]),
    [{ error: '', name: 'a', scope: '', status: '', tools: [{ description: '', name: 'x' }], version: '' }],
  )
})

void test('limits the number of MCP servers and tools', () => {
  const servers = Array.from({ length: maximumMcpServers + 5 }, (_, index) => ({ name: `server-${index}`, status: 'connected' }))
  assert.equal(parseMcpServers(servers).length, maximumMcpServers)
  const tools = Array.from({ length: maximumMcpTools + 5 }, (_, index) => ({ name: `tool-${index}` }))
  assert.equal(parseMcpServers([{ name: 'a', tools }])[0]?.tools.length, maximumMcpTools)
})

void test('reads the control response of the mcp_status request', () => {
  const event = { response: { request_id: 'mcp-status', response: { mcpServers }, subtype: 'success' }, type: 'control_response' }
  assert.deepEqual(
    getMcpStatusResponse(event, 'mcp-status')?.servers.map((server) => server.name),
    ['github', 'broken', 'linear'],
  )
  assert.equal(getMcpStatusResponse(event, 'mcp-status')?.error, '')
  // The response to the initialize request that precedes it is ignored.
  assert.equal(getMcpStatusResponse({ ...event, response: { ...event.response, request_id: 'mcp-status-initialize' } }, 'mcp-status'), undefined)
  assert.equal(getMcpStatusResponse({ type: 'system' }, 'mcp-status'), undefined)
  assert.deepEqual(getMcpStatusResponse({ response: { request_id: 'mcp-status', subtype: 'success' }, type: 'control_response' }, 'mcp-status'), {
    error: '',
    servers: [],
  })
})

void test('reads an error control response of the mcp_status request', () => {
  assert.deepEqual(
    getMcpStatusResponse(
      { response: { error: 'Not logged in', request_id: 'mcp-status', subtype: 'error' }, type: 'control_response' },
      'mcp-status',
    ),
    { error: 'Not logged in', servers: [] },
  )
  assert.deepEqual(getMcpStatusResponse({ response: { request_id: 'mcp-status', subtype: 'error' }, type: 'control_response' }, 'mcp-status'), {
    error: 'The Claude CLI could not list its MCP servers.',
    servers: [],
  })
})

void test('sends initialize before mcp_status so the servers connect first', () => {
  const lines = getMcpStatusRequest('mcp-status')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as unknown)
  assert.deepEqual(lines, [
    { request: { subtype: 'initialize' }, request_id: 'mcp-status-initialize', type: 'control_request' },
    { request: { subtype: 'mcp_status' }, request_id: 'mcp-status', type: 'control_request' },
  ])
})
