import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, typeKeys, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-command'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
    files: ['README.md', 'src/main.ts'],
    usageText: [
      'You are currently using your subscription to power your Claude Code usage',
      '',
      'Current session: 5% used · 1h of 5h · resets 1:50pm (UTC)',
      'Current week (all models): 7% used · day 4 of 7 · resets Dec 21, 10pm (UTC)',
      'Current week (Fable): 0% used · resets Dec 21, 10pm (UTC)',
      '',
      "What's contributing to your usage?",
      'Approximate · sessions on this machine only · shares overlap',
      '',
      'Last 24h · 120 requests · 4 sessions',
      '  64%  Start fresh when you switch tasks · run /clear',
      '',
      'Last 7d · 900 requests · 20 sessions',
      '  38%  Run fewer sessions at once · up to 10 at once',
    ].join('\n'),
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const attachment = Locator('.ClaudeComposerAttachments .ClaudeAttachmentLabel')
  const userMessage = Locator('.ClaudeUserMessage')
  const panel = Locator('.ClaudeUsagePanel')
  const title = Locator('.ClaudeUsagePanelTitle')
  const rowValues = Locator('.ClaudeUsageRowValue')
  const signIn = rowValues.nth(0)
  const email = rowValues.nth(1)
  const organization = rowValues.nth(2)
  const plan = rowValues.nth(3)
  const limitLabels = Locator('.ClaudeUsageLimitLabel')
  const limitPercents = Locator('.ClaudeUsageLimitPercent')
  const sessionLabel = limitLabels.nth(0)
  const sessionPercent = limitPercents.nth(0)
  const weeklyLabel = limitLabels.nth(1)
  const weeklyPercent = limitPercents.nth(1)
  const modelLabel = limitLabels.nth(2)
  const sessionReset = Locator('.ClaudeUsageLimitReset').nth(0)
  const manageLink = Locator('.ClaudeUsageLink')
  const selectedPeriod = Locator('.ClaudeUsagePeriodButtonSelected')
  const tipTitles = Locator('.ClaudeUsageTipTitle')
  const quickPickItems = Locator('.QuickPickItem')

  // A file attached before the command stays attached for the next prompt.
  await clickButton(Command, 'toggleAddMenu')
  await clickButton(Command, 'addMenu:attachFile')
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('src/main.ts')
  await expect(attachment).toHaveText('main.ts')

  // Typing /usage offers the Account and usage command, before the Context
  // window command, whose id matches too. The quick pick has closed and the
  // prompt has the real focus before the keys are typed, and the view has the
  // whole prompt before Enter, which takes another path than the typed text.
  await expect(quickPickItems).toHaveCount(0)
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await focusPrompt(Command)
  await typeKeys(Command, KeyBoard, Locator, '/usage')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(2)
  await expect(selected).toHaveText('Account and usage')

  // Enter opens the Account & Usage panel instead of asking Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(panel).toBeVisible()
  await expect(title).toHaveText('Account & Usage')
  await expect(rowValues).toHaveCount(4)
  await expect(signIn).toHaveText('Claude AI')
  await expect(email).toHaveText('someone@example.com')
  await expect(organization).toHaveText('Example Organization')
  await expect(plan).toHaveText('Claude Max')
  await expect(limitLabels).toHaveCount(3)
  await expect(sessionLabel).toHaveText('Session (5hr)')
  await expect(sessionPercent).toHaveText('5%')
  await expect(sessionReset).toHaveText('Resets 1:50pm (UTC)')
  await expect(weeklyLabel).toHaveText('Weekly (7 day)')
  await expect(weeklyPercent).toHaveText('7%')
  await expect(modelLabel).toHaveText('Weekly Fable')
  await expect(manageLink).toHaveText('Manage usage on claude.ai')
  await expect(selectedPeriod).toHaveText('Day')
  await expect(tipTitles).toHaveText('Start fresh when you switch tasks')
  await expect(userMessage).toHaveCount(0)

  // The Week toggle shows what contributed over the last 7 days.
  await clickButton(Command, 'usagePeriod:week')
  await expect(selectedPeriod).toHaveText('Week')
  await expect(tipTitles).toHaveText('Run fewer sessions at once')

  // Escape closes the panel and keeps the attached file.
  await KeyBoard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(attachment).toHaveText('main.ts')

  // Sending /usage opens the panel too, and the close button closes it.
  await focusPrompt(Command)
  await setPrompt(Command, '/usage')
  await clickButton(Command, 'submit')
  await expect(panel).toBeVisible()
  await expect(input).toHaveValue('')
  await clickButton(Command, 'closeUsagePanel')
  await expect(panel).toHaveCount(0)
  await expect(userMessage).toHaveCount(0)
}
