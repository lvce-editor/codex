import {
  activate as activateExtensionApi,
  executeCommand,
  getWorkspaceFolder,
  registerCommand,
  registerExplorerContextMenuProvider,
  registerView,
} from '@lvce-editor/api'
import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { addToClaude } from '../AddToClaude/AddToClaude.ts'
import * as ClaudeView from '../ClaudeView/ClaudeView.ts'
import { rememberExplorerResource } from '../ExplorerResources/ExplorerResources.ts'
import { focusInput } from '../FocusInput/FocusInput.ts'
import { addToClaudeCommandId, getExplorerMenuEntries } from '../GetExplorerMenuEntries/GetExplorerMenuEntries.ts'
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
  // TEMP flaky diagnostics
  registerCommand({
    execute: () => {
      const trace = ((globalThis as any).__claudeTrace ||= []) as unknown[]
      return trace.splice(0)
    },
    id: 'claude.debugTrace',
  })
  registerCommand({
    execute: focusInput,
    id: 'claude.focusInput',
  })
  registerCommand({
    execute: insertActiveFileMention,
    id: 'claude.insertMention',
  })
  registerCommand({
    execute: addToClaude,
    id: addToClaudeCommandId,
  })
  registerExplorerContextMenuProvider({
    id: 'claude.explorer',
    provideMenuEntries: async (context) => {
      rememberExplorerResource(context.uri, context.isDirectory)
      return getExplorerMenuEntries(context, await getWorkspaceFolder())
    },
  })
}

export const deactivate = (): void => {}
