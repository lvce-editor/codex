import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { agentToolUseEvents, submitPrompt, taskStartedEvent, toolResultEvent, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.agents-pill-shown'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The subagent starts in the background and Claude stays busy, so the run
  // does not finish while the test looks at the footer.
  await useMockDataAndShowClaude(Command, {
    events: [
      ...agentToolUseEvents('agent-1', 'Count lines in math.js'),
      taskStartedEvent('agent-1', 'Count lines in math.js'),
      toolResultEvent('agent-1', 'Async agent launched successfully.\nagentId: task-agent-1'),
    ],
    hang: true,
  })

  await submitPrompt(Command, 'Count the lines of math.js in the background')

  const pill = Locator('.ClaudeAgentsPill')
  const status = Locator('.ClaudeRunStatus')
  await expect(pill).toBeVisible()
  await expect(pill).toHaveText('Agents')
  await expect(pill).toHaveAttribute('title', '1 background agent is running')

  // Stopping the run ends its subagents too, so the pill goes away with it.
  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(pill).toHaveCount(0)
}
