import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.file-link-outside-workspace'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  // One tmp dir holds the workspace folder and, next to it, a file outside of
  // it. Two getTmpDir calls in the same millisecond return the same folder.
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await FileSystem.mkdir(workspaceDir)
  // Claude reports plain paths, not file uris.
  const outsidePath = `${tmpDir.replace('file://', '')}/secret.js`
  // The file exists, but outside of the workspace folder.
  await FileSystem.setFiles([
    { content: 'export const add = (a, b) => a + b\n', uri: `${workspaceDir}/math.js` },
    { content: 'export const secret = 1\n', uri: `${tmpDir}/secret.js` },
  ])
  await Workspace.setUri(workspaceDir)
  await Main.closeAllEditors()
  const reply = `Compare [secret.js](${outsidePath}), [up](../secret.js) and [math.js](math.js).`
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Compare the files')

  const text = Locator('.ClaudeAssistantText')
  const links = text.locator('.ClaudeMarkdownFileLink')
  await expect(links).toHaveCount(3)

  // A file outside of the workspace folder is not opened. A notice explains
  // why, and the view keeps working.
  const error = Locator('.ClaudeErrorMessage')
  const tabs = Locator('.MainTab')
  await clickButton(Command, `fileLink:${outsidePath}`)
  await expect(error).toHaveText(`${outsidePath} is outside of the workspace folder.`)
  await expect(tabs).toHaveCount(0)

  // A relative path that climbs out of the workspace folder is not opened either.
  await clickButton(Command, 'fileLink:../secret.js')
  await expect(error).toHaveText('../secret.js is outside of the workspace folder.')
  await expect(tabs).toHaveCount(0)

  await clickButton(Command, 'fileLink:math.js')
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  await expect(selectedTabTitle).toHaveText('math.js')
  await expect(tabs).toHaveCount(1)

  await Main.closeAllEditors()
}
