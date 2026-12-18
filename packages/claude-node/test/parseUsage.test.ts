import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getUsageArgs } from '../src/parts/ClaudeArgs/ClaudeArgs.ts'
import { parseUsageOutput } from '../src/parts/ParseUsageOutput/ParseUsageOutput.ts'
import { parseUsageLimit, parseUsageText } from '../src/parts/ParseUsageText/ParseUsageText.ts'

const unreadableRegex = /Could not read the plan usage/
const noUsageRegex = /did not report/

// Captured from `claude -p /usage --output-format json` of claude 2.1.352.
const realUsageText = [
  'You are currently using your subscription to power your Claude Code usage',
  '',
  'Current session: 31% used · 3h 36m of 5h · resets Dec 18, 5:50pm (UTC)',
  'Current week (all models): 15% used · day 4 of 7 · resets Dec 21, 9pm (UTC)',
  'Current week (Fable): 0% used · resets Dec 21, 9pm (UTC)',
  '',
  "What's contributing to your usage?",
  'Approximate · sessions on this machine only · shares overlap',
  '',
  'Last 24h · 13000 requests · 199 sessions',
  '  63%  Start fresh when you switch tasks · run /clear',
  '  52%  Run fewer sessions at once · up to 12 at once',
  '  29%  Check which model "general-purpose" subagents use',
  '  Top skills: /investigate-flaky-e2e 4%, /vscode-create-fork-draft-pr 1%',
  '  Top subagents: general-purpose 29%, fork 1%',
  '',
  'Last 7d · 29427 requests · 452 sessions',
  '  59%  Start fresh when you switch tasks · run /clear',
  '  45%  Run fewer sessions at once · up to 12 at once',
].join('\n')

void test('reads the limits, periods and tips of the /usage command', () => {
  const report = parseUsageText(realUsageText)

  assert.equal(report.error, '')
  assert.equal(report.summary, 'You are currently using your subscription to power your Claude Code usage')
  assert.equal(report.note, 'Approximate · sessions on this machine only · shares overlap')
  assert.deepEqual(report.limits, [
    { detail: '3h 36m of 5h', name: 'Current session', percent: 31, resetsAt: 'Dec 18, 5:50pm (UTC)' },
    { detail: 'day 4 of 7', name: 'Current week (all models)', percent: 15, resetsAt: 'Dec 21, 9pm (UTC)' },
    { detail: '', name: 'Current week (Fable)', percent: 0, resetsAt: 'Dec 21, 9pm (UTC)' },
  ])
  assert.equal(report.periods.length, 2)
  assert.deepEqual(report.periods[0], {
    detail: '13000 requests · 199 sessions',
    extra: ['Top skills: /investigate-flaky-e2e 4%, /vscode-create-fork-draft-pr 1%', 'Top subagents: general-purpose 29%, fork 1%'],
    label: 'Last 24h',
    tips: [
      { detail: 'run /clear', percent: 63, title: 'Start fresh when you switch tasks' },
      { detail: 'up to 12 at once', percent: 52, title: 'Run fewer sessions at once' },
      { detail: '', percent: 29, title: 'Check which model "general-purpose" subagents use' },
    ],
  })
  assert.equal(report.periods[1].label, 'Last 7d')
  assert.equal(report.periods[1].tips.length, 2)
  assert.equal(report.text, realUsageText)
})

void test('keeps unknown output as text without limits', () => {
  const report = parseUsageText('Usage is not available for API keys.')
  assert.deepEqual(report.limits, [])
  assert.deepEqual(report.periods, [])
  assert.equal(report.summary, 'Usage is not available for API keys.')
})

void test('reads a limit without details and caps its share at 100%', () => {
  assert.deepEqual(parseUsageLimit('Current session: 120% used'), { detail: '', name: 'Current session', percent: 100, resetsAt: '' })
  assert.equal(parseUsageLimit('Last 24h · 3 requests'), undefined)
  assert.equal(parseUsageLimit('Note: about 5% used'), undefined)
})

void test('reads the JSON result of the command and its errors', () => {
  const report = parseUsageOutput(JSON.stringify({ is_error: false, result: realUsageText, type: 'result' }))
  assert.equal(report.limits.length, 3)
  assert.equal(parseUsageOutput(JSON.stringify({ is_error: true, result: 'Not logged in', type: 'result' })).error, 'Not logged in')
  assert.match(parseUsageOutput('oops').error, unreadableRegex)
  assert.match(parseUsageOutput(JSON.stringify({ result: '', type: 'result' })).error, noUsageRegex)
})

void test('runs /usage without saving a session', () => {
  assert.deepEqual(getUsageArgs(), ['-p', '/usage', '--output-format', 'json', '--no-session-persistence'])
})
