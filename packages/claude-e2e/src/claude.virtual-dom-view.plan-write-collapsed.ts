import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.plan-write-collapsed'

const planPath = '/home/user/.claude/plans/add-multiply.md'

const plan = ['# Add multiply', '', '## Steps', '1. Add `multiply` to math.js', '2. Add math.test.js', '', 'Run `npm test` to verify.', ''].join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('write-1', 'Write', { content: plan, file_path: planPath }),
      toolResultEvent('write-1', `File created successfully at: ${planPath}`),
      ...textEvents('The plan is ready.', 'mock-message-2'),
      successResult('The plan is ready.'),
    ],
  })

  await submitPrompt(Command, 'Plan how to add multiply')

  const tool = Locator('.ClaudePlanWriteCall')
  const toolName = tool.locator('.ClaudeToolName')
  const summary = tool.locator('.ClaudeToolSummary')
  const linesAdded = tool.locator('.ClaudeToolLinesAdded')
  const toggle = tool.locator('.ClaudePlanWriteToggle')
  const preview = tool.locator('.ClaudeWritePreview')
  const lines = tool.locator('.ClaudeDiffLineAdded')
  const firstLine = tool.locator('.ClaudeDiffLineText').nth(0)

  // Like the Claude Code VS Code extension: "Write plan +7" without the path
  // of the plan file and without the raw Markdown.
  await expect(tool).toHaveCount(1)
  await expect(toolName).toHaveText('Write')
  await expect(summary).toHaveText('plan')
  await expect(summary).toHaveAttribute('title', planPath)
  await expect(linesAdded).toHaveText('+7')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(preview).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')

  // The chevron expands the plan and collapses it again.
  await clickButton(Command, 'toggleTool:write-1')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(lines).toHaveCount(7)
  await expect(firstLine).toHaveText('# Add multiply')

  await clickButton(Command, 'toggleTool:write-1')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(preview).toHaveCount(0)
}
