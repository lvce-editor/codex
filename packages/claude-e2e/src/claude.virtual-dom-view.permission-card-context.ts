import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { permissionRequestEvents, submitPrompt, successResult, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-card-context'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  // The card reads the file of the edit to number its lines, so the file must
  // exist in the workspace.
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/math.js`, 'export const add = (a, b) => a + b\n')
  await Workspace.setUri(tmpDir)
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Edit', {
        file_path: 'math.js',
        new_string: 'export const add = (a, b) => a + b\nexport const multiply = (a, b) => a * b',
        old_string: 'export const add = (a, b) => a + b',
      }),
      successResult('The file is updated.'),
    ],
  })
  await submitPrompt(Command, 'Add multiply to math.js')

  const card = Locator('.ClaudePermission')
  const path = Locator('.ClaudePermissionPath')
  const contextLines = card.locator('.ClaudePermissionLineContext')
  const addedLines = card.locator('.ClaudePermissionLineAdded')
  const numbers = card.locator('.ClaudePermissionNumber')
  const texts = card.locator('.ClaudePermissionText')
  const contextNumber = numbers.nth(0)
  const addedNumber = numbers.nth(1)
  const contextText = texts.nth(0)
  const addedText = texts.nth(1)

  await expect(card).toBeVisible()
  await expect(path).toHaveText('math.js')
  // The unchanged first line is shown once, before the added second line.
  await expect(contextLines).toHaveCount(1)
  await expect(addedLines).toHaveCount(1)
  await expect(contextNumber).toHaveText('1')
  await expect(contextText).toHaveText('export const add = (a, b) => a + b')
  await expect(addedNumber).toHaveText('2')
  await expect(addedText).toHaveText('export const multiply = (a, b) => a * b')
}
