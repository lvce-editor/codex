import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.file-link-missing-file'

const reply = 'See [deleted.js](deleted.js#L2) and [math.js](math.js).'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // deleted.js is not created: the file does not exist.
  await FileSystem.setFiles([{ content: 'export const add = (a, b) => a + b\n', uri: `${tmpDir}/math.js` }])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Where are the files?')

  const text = Locator('.ClaudeAssistantText')
  const links = text.locator('.ClaudeMarkdownFileLink')
  await expect(links).toHaveCount(2)

  // The click shows an error, opens no editor and does not crash the view.
  await clickButton(Command, 'fileLink:deleted.js#L2')
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveText('deleted.js does not exist.')
  const tabs = Locator('.MainTab')
  await expect(tabs).toHaveCount(0)
  await expect(text).toContainText('See deleted.js and math.js.')
  await expect(links).toHaveCount(2)

  // The view keeps working: the other link still opens its file.
  await clickButton(Command, 'fileLink:math.js')
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  await expect(selectedTabTitle).toHaveText('math.js')
  await expect(tabs).toHaveCount(1)

  await Main.closeAllEditors()
}
