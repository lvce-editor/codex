import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.file-link-line-anchor'

const reply = 'Subtraction is defined in [math.js](math.js#L3).'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.setFiles([
    {
      content: '// Math helpers\nexport const add = (a, b) => a + b\nexport const sub = (a, b) => a - b\n',
      uri: `${tmpDir}/math.js`,
    },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await useMockDataAndShowClaude(Command, {
    events: [...textEvents(reply), successResult(reply)],
  })

  await submitPrompt(Command, 'Where is sub defined?')

  const text = Locator('.ClaudeAssistantText')
  const link = text.locator('.ClaudeMarkdownFileLink')
  await expect(link).toHaveText('math.js')
  await expect(link).toHaveAttribute('title', 'math.js#L3')

  // The editor opens the file with the cursor on line 3, which is row 2 of the
  // selection [startRow, startColumn, endRow, endColumn].
  await clickButton(Command, 'fileLink:math.js#L3')
  const selectedTabTitle = Locator('.MainTabSelected .TabTitle')
  await expect(selectedTabTitle).toHaveText('math.js')
  const selections = (await Command.execute('GetActiveEditor.getSelections')) as readonly number[]
  if (selections.join(',') !== '2,0,2,0') {
    throw new Error(`Expected the cursor on line 3, got selections ${selections.join(',')}`)
  }
  const error = Locator('.ClaudeErrorMessage')
  await expect(error).toHaveCount(0)

  await Main.closeAllEditors()
}
