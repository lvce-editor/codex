import {
  activate as activateExtensionApi,
  executeCommand,
  registerCommand,
  registerView,
} from '@lvce-editor/api'
import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import * as ClaudeView from '../ClaudeView/ClaudeView.ts'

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
        try {
          await ClaudeView.useMockData(data)
        } catch {
          // Without a node process (for example in a browser) there is no
          // mock CLI; the view explains why Claude is unavailable.
        }
      }
      return executeCommand('SideBar.show', ClaudeView.viewId, true)
    },
    id: 'claude.show',
  })
}

export const deactivate = (): void => {}
