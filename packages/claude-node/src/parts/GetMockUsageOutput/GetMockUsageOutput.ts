import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockAuthStatusOutput } from '../MockClaudeOutput/MockClaudeOutput.ts'

/**
The output of the /usage command of the mock CLI, in the format of Claude CLI
2.1.352.
*/
export const mockUsageText = [
  'You are currently using your subscription to power your Claude Code usage',
  '',
  'Current session: 31% used · 3h 36m of 5h · resets Dec 18, 5:50pm (UTC)',
  'Current week (all models): 15% used · day 4 of 7 · resets Dec 21, 9pm (UTC)',
  'Current week (Fable): 0% used · resets Dec 21, 9pm (UTC)',
  '',
  "What's contributing to your usage?",
  'Approximate · sessions on this machine only · shares overlap',
  '',
  'Last 24h · 1300 requests · 19 sessions',
  '  63%  Start fresh when you switch tasks · run /clear',
  '  29%  Check which model "general-purpose" subagents use',
  '  Top subagents: general-purpose 29%',
  '',
  'Last 7d · 2900 requests · 45 sessions',
  '  59%  Start fresh when you switch tasks · run /clear',
  '  45%  Run fewer sessions at once · up to 12 at once',
].join('\n')

/**
Returns what `claude -p /usage --output-format json` of the mock CLI writes:
a result event with the output of the command.
*/
export const getMockUsageOutput = (data: Readonly<MockClaudeData>): MockAuthStatusOutput => {
  const isError = Boolean(data.usageError)
  const result = {
    is_error: isError,
    local_command: 'usage',
    result: isError ? data.usageError : (data.usageText ?? mockUsageText),
    subtype: 'success',
    total_cost_usd: 0,
    type: 'result',
  }
  return {
    exitCode: isError ? 1 : 0,
    stdout: `${JSON.stringify(result)}\n`,
  }
}
