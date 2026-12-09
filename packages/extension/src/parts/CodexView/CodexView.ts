import type { InstanceView } from '@lvce-editor/api'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import {
  createInstance,
  type ActiveCodexViewInstance,
} from '../CreateInstance/CreateInstance.ts'

export const viewId = 'codex.views.sessions'

export const view: InstanceView<
  ActiveCodexViewInstance,
  Readonly<CodexViewState>
> = {
  commands: {
    'codex.accessMenu.accept': (instance) => {
      instance.acceptAccessMode()
      return instance
    },
    'codex.accessMenu.close': (instance) => {
      instance.closeAccessMenu()
      return instance
    },
    'codex.accessMenu.selectNext': (instance) => {
      instance.moveAccessSelection(1)
      return instance
    },
    'codex.accessMenu.selectPrevious': (instance) => {
      instance.moveAccessSelection(-1)
      return instance
    },
    'codex.accessMenu.show': (instance) => {
      instance.openAccessMenu()
      return instance
    },
    'codex.newSession': (instance) => {
      instance.newSession()
      return instance
    },
    'codex.openSession': async (instance, threadId?: string) => {
      if (threadId) {
        await instance.openSession(threadId)
      }
      return instance
    },
    'codex.recentChats.accept': async (instance) => {
      await instance.acceptRecentChat()
      return instance
    },
    'codex.recentChats.close': (instance) => {
      instance.closeRecentChats()
      return instance
    },
    'codex.recentChats.selectNext': (instance) => {
      instance.moveRecentChatSelection(1)
      return instance
    },
    'codex.recentChats.selectPrevious': (instance) => {
      instance.moveRecentChatSelection(-1)
      return instance
    },
    'codex.recentChats.show': (instance) => {
      instance.openRecentChats()
      return instance
    },
    'codex.refresh': async (instance) => {
      await instance.refresh()
      return instance
    },
    'codex.slashCommands.accept': async (instance) => {
      await instance.acceptSlashCommand()
      return instance
    },
    'codex.slashCommands.close': (instance) => {
      instance.closeSlashMenu()
      return instance
    },
    'codex.slashCommands.execute': async (instance, id?: string) => {
      if (id) {
        await instance.executeSlashCommand(id)
      }
      return instance
    },
    'codex.slashCommands.selectNext': (instance) => {
      instance.moveSlashSelection(1)
      return instance
    },
    'codex.slashCommands.selectPrevious': (instance) => {
      instance.moveSlashSelection(-1)
      return instance
    },
    'codex.startSession': async (instance) => {
      await instance.startSession()
      return instance
    },
    'codex.stopSession': async (instance, threadId?: string) => {
      await instance.stopSession(threadId)
      return instance
    },
    'codex.submitPrompt': async (instance) => {
      await instance.submitPrompt()
      return instance
    },
  },
  create: createInstance,
  displayName: 'Codex',
  getComponentState: (instance) => instance.getComponentState(),
  icon: 'sparkle',
  id: viewId,
  kind: 'virtualDom',
  setComponentState: (instance, state) => instance.setComponentState(state),
  title: 'Codex',
}

export { useMockData } from '../CreateInstance/CreateInstance.ts'
