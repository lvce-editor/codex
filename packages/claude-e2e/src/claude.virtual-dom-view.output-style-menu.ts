import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, mockOutputStyles, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.output-style-menu'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { outputStyle: 'default', outputStyles: mockOutputStyles })

  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const menu = Locator('.ClaudeOutputStyleMenu')
  const title = Locator('.ClaudeOutputStyleMenuTitle')
  const checked = Locator('.ClaudeOutputStyleItemChecked .ClaudeOutputStyleItemLabel')
  const defaultItem = Locator('#ClaudeOutputStyleItem-0 .ClaudeOutputStyleItemLabel')
  const proactiveItem = Locator('#ClaudeOutputStyleItem-1 .ClaudeOutputStyleItemLabel')
  const conciseItem = Locator('#ClaudeOutputStyleItem-2 .ClaudeOutputStyleItemLabel')
  const explanatoryItem = Locator('#ClaudeOutputStyleItem-3 .ClaudeOutputStyleItemLabel')
  const learningItem = Locator('#ClaudeOutputStyleItem-4 .ClaudeOutputStyleItemLabel')
  const selectedItem = Locator('.ClaudeOutputStyleItemSelected .ClaudeOutputStyleItemLabel')

  // /output-style opens the Output style menu instead of sending the command.
  await focusPrompt(Command)
  await setPrompt(Command, '/output-style')
  await expect(selected).toHaveText('Output style')
  await KeyBoard.press('Enter')
  await expect(input).toHaveValue('')
  await expect(menu).toBeVisible()
  await expect(title).toHaveText('Output style')

  // The styles of the CLI are listed in its order, and the current one is checked.
  await expect(defaultItem).toHaveText('Default')
  await expect(proactiveItem).toHaveText('Proactive')
  await expect(conciseItem).toHaveText('Concise')
  await expect(explanatoryItem).toHaveText('Explanatory')
  await expect(learningItem).toHaveText('Learning')
  await expect(checked).toHaveText('Default')
  await expect(selectedItem).toHaveText('Default')

  // Escape closes the menu and returns the focus to the prompt.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
}
