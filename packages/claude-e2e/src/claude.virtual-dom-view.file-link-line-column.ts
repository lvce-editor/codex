import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.file-link-line-column'

const reply = 'The typo is at `src/a.ts:12:5`, see there.'

const content = Array.from({ length: 14 }, (_, index) => `const value${index + 1} = ${index + 1}`).join('\n')

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.mkdir(`${tmpDir}/src`)
  await FileSystem.setFiles([{ content, uri: `${tmpDir}/src/a.ts` }])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Where is the typo?')

  // The reference stays inline code, and it is clickable.
  const text = Locator('.ClaudeAssistantText')
  const code = text.locator('.ClaudeInlineCode.ClaudeMarkdownFileLink')
  await expect(code).toHaveText('src/a.ts:12:5')

  // The editor opens the file with the cursor on line 12, column 5, which is
  // row 11, column 4 of the selection [startRow, startColumn, endRow, endColumn].
  await clickButton(Command, 'fileLink:src/a.ts:12:5')
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  await expect(selectedTabTitle).toHaveText('a.ts')
  const selections = (await Command.execute('GetActiveEditor.getSelections')) as readonly number[]
  if (selections.join(',') !== '11,4,11,4') {
    throw new Error(`Expected the cursor on line 12, column 5, got selections ${selections.join(',')}`)
  }
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveCount(0)

  await Main.closeAllEditors()
}
