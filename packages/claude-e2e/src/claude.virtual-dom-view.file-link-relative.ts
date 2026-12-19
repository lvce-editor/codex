import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.file-link-relative'

const reply = 'The function lives in [math.js](math.js).'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.setFiles([{ content: 'export const add = (a, b) => a + b\n', uri: `${tmpDir}/math.js` }])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Where is add defined?')

  // The link shows its label and points at the file in its title.
  const text = Locator('.ClaudeAssistantText')
  await expect(text).toContainText('The function lives in math.js.')
  const link = text.locator('.ClaudeMarkdownFileLink')
  await expect(link).toHaveText('math.js')
  await expect(link).toHaveAttribute('title', 'math.js')

  // The click opens the file, relative to the workspace folder, in the editor.
  await clickButton(Command, 'fileLink:math.js')
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  await expect(selectedTabTitle).toHaveText('math.js')
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveCount(0)

  await Main.closeAllEditors()
}
