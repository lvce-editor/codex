import { activate as activateExtensionApi, executeCommand, registerCommand, registerView } from '@lvce-editor/api'
import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import * as ClaudeView from '../ClaudeView/ClaudeView.ts'
import { focusInput } from '../FocusInput/FocusInput.ts'
import { insertActiveFileMention } from '../InsertActiveFileMention/InsertActiveFileMention.ts'

const state = { isActivated: false }

export const activate = async (): Promise<void> => {
  if (state.isActivated) {
    return
  }
  state.isActivated = true
  await activateExtensionApi()
  registerView(ClaudeView.view)
  registerCommand({
    execute: async (data?: Readonly<MockClaudeData>) => {
      if (data) {
        await ClaudeView.useMockData(data)
      }
      return executeCommand('SideBar.show', ClaudeView.viewId, true)
    },
    id: 'claude.show',
  })
  registerCommand({
    execute: focusInput,
    id: 'claude.focusInput',
  })
  registerCommand({
    execute: insertActiveFileMention,
    id: 'claude.insertMention',
  })
}

export const deactivate = (): void => {}
