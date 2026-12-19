import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.file-link-absolute'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  // Claude reports plain paths, not file uris.
  const dir = tmpDir.replace('file://', '')
  await FileSystem.mkdir(`${tmpDir}/src`)
  await FileSystem.setFiles([{ content: 'export const a = 1\nexport const b = 2\n', uri: `${tmpDir}/src/a.ts` }])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  const reply = `It is exported from [a.ts](${dir}/src/a.ts#L2).`
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Where is b exported?')

  const text = Locator('.ClaudeAssistantText')
  const link = text.locator('.ClaudeMarkdownFileLink')
  await expect(link).toHaveText('a.ts')
  await expect(link).toHaveAttribute('title', `${dir}/src/a.ts#L2`)

  // An absolute path inside the workspace folder opens like a relative one.
  await clickButton(Command, `fileLink:${dir}/src/a.ts#L2`)
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  await expect(selectedTabTitle).toHaveText('a.ts')
  const selections = (await Command.execute('GetActiveEditor.getSelections')) as readonly number[]
  if (selections.join(',') !== '1,0,1,0') {
    throw new Error(`Expected the cursor on line 2, got selections ${selections.join(',')}`)
  }
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveCount(0)

  await Main.closeAllEditors()
}
