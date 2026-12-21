import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  focusPrompt,
  mockInitializeModels,
  setPrompt,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.status-command'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
    mcpServers: [
      { name: 'github', status: 'connected' },
      { name: 'slack', status: 'failed' },
    ],
    models: mockInitializeModels,
    sessionId: 'mock-status-session',
    version: '2.1.353',
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const panel = Locator('.ClaudeStatusPanel')
  const title = Locator('.ClaudeStatusPanelTitle')
  const sectionTitles = Locator('.ClaudeStatusSectionTitle')
  const sessionTitle = sectionTitles.nth(0)
  const environmentTitle = sectionTitles.nth(1)
  const version = Locator('.ClaudeStatusRow[data-row="version"] .ClaudeStatusRowValue')
  const sessionId = Locator('.ClaudeStatusRow[data-row="session-id"] .ClaudeStatusRowValue')
  const loginMethod = Locator('.ClaudeStatusRow[data-row="login-method"] .ClaudeStatusRowValue')
  const organization = Locator('.ClaudeStatusRow[data-row="organization"] .ClaudeStatusRowValue')
  const email = Locator('.ClaudeStatusRow[data-row="email"] .ClaudeStatusRowValue')
  const model = Locator('.ClaudeStatusRow[data-row="model"] .ClaudeStatusRowValue')
  const mcpServers = Locator('.ClaudeStatusRow[data-row="mcp-servers"] .ClaudeStatusRowValue')
  const userMessage = Locator('.ClaudeUserMessage')
  const output = Locator('.ClaudeAssistantText')

  // The / menu offers Status for /status.
  await focusPrompt(Command)
  await setPrompt(Command, '/status')
  await expect(menu).toBeVisible()
  await expect(selected).toHaveText('Status')

  // Enter opens the Status panel instead of asking Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(panel).toBeVisible()
  await expect(title).toHaveText('Status')
  await expect(sectionTitles).toHaveCount(2)
  await expect(sessionTitle).toHaveText('Session')
  await expect(environmentTitle).toHaveText('Environment')
  await expect(version).toHaveText('2.1.353')
  await expect(sessionId).toHaveText('New session')
  await expect(loginMethod).toHaveText('Claude Max account')
  await expect(organization).toHaveText('Example Organization')
  await expect(email).toHaveText('someone@example.com')
  await expect(model).toHaveText('claude-opus-5-5')
  await expect(mcpServers).toHaveText('1 connected · 1 failed')
  await expect(userMessage).toHaveCount(0)

  // Escape closes the panel.
  await KeyBoard.press('Escape')
  await expect(panel).toHaveCount(0)

  // After a prompt, the panel shows the session of the chat. Sending /status
  // opens the panel too, and the close button closes it.
  await submitPrompt(Command, 'Hello')
  await expect(output).toHaveText('Mock Claude received: Hello')
  await focusPrompt(Command)
  await setPrompt(Command, '/status')
  await clickButton(Command, 'submit')
  await expect(panel).toBeVisible()
  await expect(input).toHaveValue('')
  await expect(sessionId).toHaveText('mock-status-session')
  await expect(userMessage).toHaveCount(1)
  await clickButton(Command, 'closeStatusPanel')
  await expect(panel).toHaveCount(0)
}
