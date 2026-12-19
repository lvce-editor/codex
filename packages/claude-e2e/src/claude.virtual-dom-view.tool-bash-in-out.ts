import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-bash-in-out'

const command = `mkdir -p /tmp/claude-chart && cd /tmp/claude-chart && curl -sL https://example.com/renderer.svg -o renderer.svg && wc -c renderer.svg`

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Downloading the chart.'),
      ...toolUseEvents('tool-1', 'Bash', { command, description: 'Download chart SVG' }),
      toolResultEvent('tool-1', '4915648 renderer.svg'),
      ...textEvents('The chart is 4.9 MB.', 'mock-message-2'),
      successResult('The chart is 4.9 MB.'),
    ],
  })

  await submitPrompt(Command, 'Download the chart')

  // The command and the output share one box with IN and OUT rows.
  const tool = Locator('.ClaudeToolCall')
  const block = tool.locator('.ClaudeBashBlock')
  const labels = block.locator('.ClaudeBashLabel')
  const bashCommand = block.locator('.ClaudeBashInput .ClaudeBashCommand')
  const output = block.locator('.ClaudeBashOutput .ClaudeToolResult')
  const summary = tool.locator('.ClaudeToolSummary')
  const inputLabel = labels.nth(0)
  const outputLabel = labels.nth(1)
  await expect(summary).toHaveText('Download chart SVG')
  await expect(labels).toHaveCount(2)
  await expect(inputLabel).toHaveText('IN')
  await expect(outputLabel).toHaveText('OUT')
  // The whole command is shown and wraps instead of being cut off.
  await expect(bashCommand).toHaveText(command)
  await expect(bashCommand).toHaveCSS('white-space', 'pre-wrap')
  await expect(output).toHaveText('4915648 renderer.svg')
  // The output fills its row instead of being a separate box.
  await expect(output).toHaveCSS('border-left-style', 'none')
  await expect(block).toHaveCSS('border-left-style', 'solid')
}
