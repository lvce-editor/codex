import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import type { MockClaudeData, RunSnapshot } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { ClaudeRunner, parseAccountStatus } from '../src/claudeClient.ts'

const notLoggedInRegex = /not logged in/
const lineCountRegex = /2 line/
const missingCliRegex = /Could not find the Claude CLI/
const loginStatusRegex = /login status/

const runners = new Set<ClaudeRunner>()

afterEach(() => {
  for (const runner of runners) {
    runner.stopAll()
  }
  runners.clear()
})

const createRunner = (data: Readonly<MockClaudeData>): ClaudeRunner => {
  const runner = new ClaudeRunner()
  runner.useMockData(data)
  runners.add(runner)
  return runner
}

const runToEnd = async (data: Readonly<MockClaudeData>): Promise<RunSnapshot> => {
  const runner = createRunner(data)
  const started = runner.start({ prompt: 'Hello' })
  let snapshot = await runner.read(started.id)
  while (snapshot.status === 'running') {
    snapshot = await runner.read(started.id, snapshot.version)
  }
  return snapshot
}

// Captured from claude 2.1.339 without credentials.
const notLoggedInEvents = [
  {
    error: 'authentication_failed',
    is_api_error_message: true,
    message: {
      content: [{ text: 'Not logged in · Please run /login', type: 'text' }],
      id: 'synthetic-1',
      model: '<synthetic>',
      role: 'assistant',
      type: 'message',
    },
    parent_tool_use_id: null,
    type: 'assistant',
  },
  {
    api_error: 'no_credential',
    is_error: true,
    result: 'Not logged in · Please run /login',
    subtype: 'success',
    type: 'result',
  },
]

const usageLimitEvents = [
  {
    rate_limit_info: {
      rateLimitType: 'five_hour',
      resetsAt: 1_800_000_000,
      status: 'rejected',
    },
    type: 'rate_limit_event',
  },
  {
    error: 'rate_limit',
    is_api_error_message: true,
    message: {
      content: [{ text: "You've hit your usage limit", type: 'text' }],
      id: 'synthetic-2',
      role: 'assistant',
      type: 'message',
    },
    type: 'assistant',
  },
  {
    is_error: true,
    result: "You've hit your usage limit",
    subtype: 'success',
    type: 'result',
  },
]

void test('classifies a missing login from the CLI stream', async () => {
  const snapshot = await runToEnd({ events: notLoggedInEvents, exitCode: 1 })

  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.errorKind, 'notLoggedIn')
  assert.match(snapshot.error, notLoggedInRegex)
  assert.equal(snapshot.errorDetail, 'Not logged in · Please run /login')
  assert.equal(snapshot.output, '')
})

void test('classifies a usage limit and keeps the rate limit info', async () => {
  const snapshot = await runToEnd({ events: usageLimitEvents, exitCode: 1 })

  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.errorKind, 'usageLimit')
  assert.deepEqual(snapshot.rateLimit, {
    rateLimitType: 'five_hour',
    resetsAt: 1_800_000_000,
    status: 'rejected',
    utilization: -1,
  })
})

void test('reports a usage warning on a successful run', async () => {
  const snapshot = await runToEnd({
    events: [
      {
        rate_limit_info: {
          rateLimitType: 'seven_day',
          status: 'allowed_warning',
          utilization: 0.9,
        },
        type: 'rate_limit_event',
      },
      { is_error: false, result: 'ok', subtype: 'success', type: 'result' },
    ],
  })

  assert.equal(snapshot.status, 'completed')
  assert.equal(snapshot.errorKind, '')
  assert.equal(snapshot.rateLimit?.status, 'allowed_warning')
  assert.equal(snapshot.rateLimit.utilization, 90)
})

void test('classifies billing and overload errors', async () => {
  const billing = await runToEnd({
    events: [
      {
        error: 'billing_error',
        message: { content: [{ text: 'Credit balance is too low' }] },
        type: 'assistant',
      },
      { is_error: true, result: 'Credit balance is too low', type: 'result' },
    ],
    exitCode: 1,
  })
  const overloaded = await runToEnd({
    events: [
      {
        error: 'overloaded',
        message: { content: [{ text: 'Overloaded' }] },
        type: 'assistant',
      },
      { is_error: true, result: 'Overloaded', type: 'result' },
    ],
    exitCode: 1,
  })

  assert.equal(billing.errorKind, 'billing')
  assert.equal(billing.errorDetail, 'Credit balance is too low')
  assert.equal(overloaded.errorKind, 'overloaded')
})

void test('reports output that is not stream-json', async () => {
  const snapshot = await runToEnd({
    events: ['this is not json', '{"broken":'],
  })

  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.errorKind, 'malformedOutput')
  assert.match(snapshot.errorDetail, lineCountRegex)
})

void test('reports a CLI that exits without stderr with a header only', async () => {
  const snapshot = await runToEnd({ chunks: [], exitCode: 1 })

  assert.equal(snapshot.errorKind, 'exitCode')
  assert.equal(snapshot.error, 'Claude Code process exited with code 1.')
  assert.equal(snapshot.errorDetail, '')
})

void test('bounds the stderr detail of a CLI that exits with 100 KB of stderr', async () => {
  const snapshot = await runToEnd({ chunks: [], exitCode: 1, stderrCharacters: 100_000 })

  assert.equal(snapshot.error, 'Claude Code process exited with code 1.')
  assert.ok(snapshot.errorDetail.length <= 4001)
})

void test('keeps partial output when the CLI crashes', async () => {
  const snapshot = await runToEnd({
    chunks: ['Partial answer'],
    exitCode: 3,
    stderr: 'Segmentation fault',
  })

  assert.equal(snapshot.status, 'failed')
  assert.equal(snapshot.errorKind, 'exitCode')
  assert.equal(snapshot.error, 'Claude Code process exited with code 3.')
  assert.equal(snapshot.errorDetail, 'Segmentation fault')
  assert.equal(snapshot.output, 'Partial answer')
})

void test('reports a missing CLI for runs and the account', async () => {
  const runner = createRunner({ notInstalled: true })
  const started = runner.start({ prompt: 'Hello' })
  let snapshot = await runner.read(started.id)
  while (snapshot.status === 'running') {
    snapshot = await runner.read(started.id, snapshot.version)
  }
  const account = await runner.getAccount()

  assert.equal(snapshot.errorKind, 'notInstalled')
  assert.equal(account.installed, false)
  assert.equal(account.loggedIn, false)
  assert.match(account.error, missingCliRegex)
})

void test('reads the account from claude auth status', async () => {
  const pro = await createRunner({}).getAccount()
  const max = await createRunner({
    account: { subscriptionType: 'max' },
  }).getAccount()
  const loggedOut = await createRunner({
    account: { loggedIn: false },
  }).getAccount()

  assert.deepEqual(pro, {
    authMethod: 'claude.ai',
    email: 'user@example.com',
    error: '',
    installed: true,
    loggedIn: true,
    organization: "user@example.com's Organization",
    subscriptionType: 'pro',
  })
  assert.equal(max.subscriptionType, 'max')
  assert.deepEqual(loggedOut, {
    authMethod: 'none',
    email: '',
    error: '',
    installed: true,
    loggedIn: false,
    organization: '',
    subscriptionType: '',
  })
})

void test('parses real auth status output', () => {
  // Captured from claude 2.1.339 without credentials (exit code 1).
  const loggedOut = parseAccountStatus(
    JSON.stringify({
      analyticsDisabled: false,
      apiProvider: 'firstParty',
      authMethod: 'none',
      loggedIn: false,
      loginExpiresAt: null,
    }),
  )

  assert.equal(loggedOut.loggedIn, false)
  assert.equal(loggedOut.authMethod, 'none')
  assert.equal(loggedOut.email, '')

  // Captured from claude 2.1.352 with a claude.ai login (ids shortened).
  const loggedIn = parseAccountStatus(
    JSON.stringify({
      apiProvider: 'firstParty',
      authMethod: 'claude.ai',
      email: 'someone@example.com',
      loggedIn: true,
      orgId: 'org-1',
      orgName: "someone@example.com's Organization",
      planTier: 'max_20x',
      subscriptionType: 'max',
    }),
  )
  assert.equal(loggedIn.email, 'someone@example.com')
  assert.equal(loggedIn.organization, "someone@example.com's Organization")
  assert.equal(loggedIn.subscriptionType, 'max')
  assert.match(parseAccountStatus('Unknown command').error, loginStatusRegex)
})
