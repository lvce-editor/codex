import type { InstanceView } from '@lvce-editor/api'
import type { ClaudeViewState } from '../Render/Render.ts'
import { createInstance, type ActiveClaudeViewInstance } from '../CreateInstance/CreateInstance.ts'

export const viewId = 'claude.views.chat'

export const view: InstanceView<ActiveClaudeViewInstance, Readonly<ClaudeViewState>> = {
  commands: {
    'claude.addMenu.accept': (instance) => {
      // The file picker stays open until the user chooses a file.
      void instance.acceptAddMenu()
      return instance
    },
    'claude.addMenu.close': (instance) => {
      instance.closeAddMenu()
      return instance
    },
    'claude.addMenu.selectNext': (instance) => {
      instance.moveAddMenuSelection(1)
      return instance
    },
    'claude.addMenu.selectPrevious': (instance) => {
      instance.moveAddMenuSelection(-1)
      return instance
    },
    'claude.attachFile': (instance) => {
      // The file picker stays open until the user chooses a file.
      void instance.attachFile()
      return instance
    },
    'claude.composerTooltip.dismiss': (instance) => {
      instance.dismissComposerTooltip()
      return instance
    },
    'claude.contextDialog.close': (instance) => {
      instance.closeContextDialog()
      return instance
    },
    'claude.dialog.focusNext': (instance) => {
      instance.moveDialogFocus(1)
      return instance
    },
    'claude.dialog.focusPrevious': (instance) => {
      instance.moveDialogFocus(-1)
      return instance
    },
    'claude.exportDialog.close': (instance) => {
      instance.closeExportDialog()
      return instance
    },
    'claude.feedbackDialog.close': (instance) => {
      instance.closeFeedbackDialog()
      return instance
    },
    'claude.goToNextPrompt': (instance) => {
      instance.goToPrompt(1)
      return instance
    },
    'claude.goToPreviousPrompt': (instance) => {
      instance.goToPrompt(-1)
      return instance
    },
    'claude.historyMenu.accept': async (instance) => {
      await instance.acceptHistory()
      return instance
    },
    'claude.historyMenu.close': (instance) => {
      instance.closeHistory()
      return instance
    },
    'claude.historyMenu.selectNext': (instance) => {
      instance.moveHistorySelection(1)
      return instance
    },
    'claude.historyMenu.selectPrevious': (instance) => {
      instance.moveHistorySelection(-1)
      return instance
    },
    'claude.hooksDialog.close': (instance) => {
      instance.closeHooksDialog()
      return instance
    },
    'claude.insertLineBreak': (instance) => {
      instance.insertPromptLineBreak()
      return instance
    },
    'claude.logout': async (instance) => {
      await instance.logout()
      return instance
    },
    'claude.mcpDialog.close': (instance) => {
      instance.closeMcpDialog()
      return instance
    },
    'claude.mentionMenu.accept': (instance) => {
      instance.acceptMentionMenu()
      return instance
    },
    'claude.mentionMenu.close': (instance) => {
      instance.closeMentionMenu()
      return instance
    },
    'claude.mentionMenu.selectNext': (instance) => {
      instance.moveMentionSelection(1)
      return instance
    },
    'claude.mentionMenu.selectPrevious': (instance) => {
      instance.moveMentionSelection(-1)
      return instance
    },
    'claude.messageMenu.accept': async (instance) => {
      await instance.acceptMessageMenu()
      return instance
    },
    'claude.messageMenu.close': (instance) => {
      instance.closeMessageMenu()
      return instance
    },
    'claude.messageMenu.selectNext': (instance) => {
      instance.moveMessageMenuSelection(1)
      return instance
    },
    'claude.messageMenu.selectPrevious': (instance) => {
      instance.moveMessageMenuSelection(-1)
      return instance
    },
    'claude.modelMenu.accept': (instance) => {
      instance.acceptModelMenu()
      return instance
    },
    'claude.modelMenu.close': (instance) => {
      instance.closeModelMenu()
      return instance
    },
    'claude.modelMenu.effortDown': (instance) => {
      instance.stepModelMenuEffort(-1)
      return instance
    },
    'claude.modelMenu.effortUp': (instance) => {
      instance.stepModelMenuEffort(1)
      return instance
    },
    'claude.modelMenu.selectNext': (instance) => {
      instance.moveModelMenuSelection(1)
      return instance
    },
    'claude.modelMenu.selectPrevious': (instance) => {
      instance.moveModelMenuSelection(-1)
      return instance
    },
    'claude.newChat': async (instance) => {
      await instance.newChat()
      return instance
    },
    'claude.nextSession': async (instance) => {
      await instance.openAdjacentChat(1)
      return instance
    },
    'claude.outputStyleMenu.accept': (instance) => {
      instance.acceptOutputStyle()
      return instance
    },
    'claude.outputStyleMenu.close': (instance) => {
      instance.closeOutputStyleMenu()
      return instance
    },
    'claude.outputStyleMenu.selectNext': (instance) => {
      instance.moveOutputStyleSelection(1)
      return instance
    },
    'claude.outputStyleMenu.selectPrevious': (instance) => {
      instance.moveOutputStyleSelection(-1)
      return instance
    },
    'claude.permission.cancel': async (instance) => {
      await instance.cancelPermission()
      return instance
    },
    'claude.permission.choose1': async (instance) => {
      await instance.choosePermissionNumber(1)
      return instance
    },
    'claude.permission.choose2': async (instance) => {
      await instance.choosePermissionNumber(2)
      return instance
    },
    'claude.permission.choose3': async (instance) => {
      await instance.choosePermissionNumber(3)
      return instance
    },
    'claude.permission.selectNext': (instance) => {
      instance.movePermissionFocus(1)
      return instance
    },
    'claude.permission.selectPrevious': (instance) => {
      instance.movePermissionFocus(-1)
      return instance
    },
    'claude.permission.submit': async (instance) => {
      await instance.submitPermission()
      return instance
    },
    'claude.permissionMenu.accept': (instance) => {
      instance.acceptPermissionMode()
      return instance
    },
    'claude.permissionMenu.close': (instance) => {
      instance.closePermissionMenu()
      return instance
    },
    'claude.permissionMenu.selectNext': (instance) => {
      instance.movePermissionSelection(1)
      return instance
    },
    'claude.permissionMenu.selectPrevious': (instance) => {
      instance.movePermissionSelection(-1)
      return instance
    },
    'claude.permissionMode.cycle': (instance) => {
      instance.cyclePermissionMode()
      return instance
    },
    'claude.plan.keepPlanning': async (instance) => {
      await instance.keepPlanning()
      return instance
    },
    'claude.plan.selectNext': (instance) => {
      instance.movePlanFocus(1)
      return instance
    },
    'claude.plan.selectPrevious': (instance) => {
      instance.movePlanFocus(-1)
      return instance
    },
    'claude.plan.submit': async (instance) => {
      await instance.submitPlan()
      return instance
    },
    'claude.previousSession': async (instance) => {
      await instance.openAdjacentChat(-1)
      return instance
    },
    'claude.promptHistory.down': (instance) => {
      instance.showNewerPrompt()
      return instance
    },
    'claude.promptHistory.up': (instance) => {
      instance.showOlderPrompt()
      return instance
    },
    'claude.question.cancel': async (instance) => {
      await instance.cancelQuestion()
      return instance
    },
    'claude.question.choose1': (instance) => {
      instance.chooseQuestionNumber(1)
      return instance
    },
    'claude.question.choose2': (instance) => {
      instance.chooseQuestionNumber(2)
      return instance
    },
    'claude.question.choose3': (instance) => {
      instance.chooseQuestionNumber(3)
      return instance
    },
    'claude.question.choose4': (instance) => {
      instance.chooseQuestionNumber(4)
      return instance
    },
    'claude.question.choose5': (instance) => {
      instance.chooseQuestionNumber(5)
      return instance
    },
    'claude.question.choose6': (instance) => {
      instance.chooseQuestionNumber(6)
      return instance
    },
    'claude.question.choose7': (instance) => {
      instance.chooseQuestionNumber(7)
      return instance
    },
    'claude.question.choose8': (instance) => {
      instance.chooseQuestionNumber(8)
      return instance
    },
    'claude.question.choose9': (instance) => {
      instance.chooseQuestionNumber(9)
      return instance
    },
    'claude.question.selectNext': (instance) => {
      instance.moveQuestionFocus(1)
      return instance
    },
    'claude.question.selectPrevious': (instance) => {
      instance.moveQuestionFocus(-1)
      return instance
    },
    'claude.question.submit': async (instance) => {
      await instance.submitQuestion()
      return instance
    },
    'claude.question.toggle': (instance) => {
      instance.toggleFocusedQuestionOption()
      return instance
    },
    'claude.refreshAccount': async (instance) => {
      await instance.refreshAccount()
      return instance
    },
    'claude.reopenClosedSession': async (instance) => {
      await instance.reopenClosedChat()
      return instance
    },
    'claude.showLogs': async (instance) => {
      await instance.showLogs()
      return instance
    },
    'claude.showStatus': (instance) => {
      // The status is read in the background, so do not hold up other
      // commands of this view meanwhile.
      void instance.showStatus()
      return instance
    },
    'claude.showUsage': (instance) => {
      // The usage is read in the background, so do not hold up other
      // commands of this view meanwhile.
      void instance.showUsage()
      return instance
    },
    'claude.slashMenu.accept': (instance) => {
      // Attach file and Mention file keep the menu's prompt until a file is
      // chosen, so do not hold up other events of this view meanwhile.
      void instance.acceptSlashMenu()
      return instance
    },
    'claude.slashMenu.close': (instance) => {
      instance.closeSlashMenu()
      return instance
    },
    'claude.slashMenu.decreaseEffort': (instance) => {
      instance.moveSlashEffort(-1)
      return instance
    },
    'claude.slashMenu.increaseEffort': (instance) => {
      instance.moveSlashEffort(1)
      return instance
    },
    'claude.slashMenu.selectNext': (instance) => {
      instance.moveSlashSelection(1)
      return instance
    },
    'claude.slashMenu.selectPrevious': (instance) => {
      instance.moveSlashSelection(-1)
      return instance
    },
    'claude.statusPanel.close': (instance) => {
      instance.closeStatusPanel()
      return instance
    },
    'claude.stop': async (instance) => {
      await instance.stop()
      return instance
    },
    'claude.submit': async (instance) => {
      await instance.submit()
      return instance
    },
    'claude.toggleBookmark': (instance) => {
      instance.toggleBookmark()
      return instance
    },
    'claude.toggleHistory': (instance) => {
      instance.toggleHistory()
      return instance
    },
    'claude.usagePanel.close': (instance) => {
      instance.closeUsagePanel()
      return instance
    },
  },
  create: createInstance,
  displayName: 'Claude Code',
  eventListeners: [
    {
      // A click in the plan of the "Accept this plan?" card selects the block
      // that was clicked; see handlePlanLineClick. It has its own handler, so
      // that a link in the plan is not clicked twice.
      name: 'handlePlanLineClick',
      params: ['handlePlanLineClick', 'event.target.name'],
    },
    {
      // A press on a step of an effort slider starts a drag. The step keeps the
      // pointer until it is released, so the slider follows the pointer even
      // outside of it. The neighbors of the step give the distance between
      // steps, see EffortDrag.
      name: 'handleEffortPointerDown',
      params: [
        'handleEffortPointerDown',
        'event.target.name',
        'event.clientX',
        'event.target.offsetLeft',
        'event.target.previousElementSibling.offsetLeft',
        'event.target.nextElementSibling.offsetLeft',
      ],
      trackPointerEvents: ['handleEffortPointerMove', 'handleEffortPointerUp'],
    },
    {
      name: 'handleEffortPointerMove',
      params: ['handleEffortPointerMove', 'event.clientX'],
    },
    {
      name: 'handleEffortPointerUp',
      params: ['handleEffortPointerUp', 'event.clientX'],
    },
    {
      // Where the turn of a focused prompt is: the prompt is in its sticky row,
      // the first child of the turn. See handlePromptFocus.
      name: 'handlePromptFocus',
      params: ['handlePromptFocus', 'event.target.id', 'event.target.parentNode.parentNode.offsetTop'],
    },
    {
      // The caret or selected text of the prompt field after a key or a click,
      // see handlePromptSelectionChange.
      name: 'handlePromptSelectionChange',
      params: ['handlePromptSelectionChange', 'event.target.value', 'event.target.selectionStart', 'event.target.selectionEnd'],
    },
    {
      // Whether the transcript shows its last line; see handleTranscriptScroll.
      name: 'handleTranscriptScroll',
      params: ['handleTranscriptScroll', 'event.target.scrollTop', 'event.target.scrollHeight', 'event.target.clientHeight'],
      passive: true,
    },
  ],
  getComponentState: (instance) => instance.getComponentState(),
  icon: 'sparkle',
  id: viewId,
  kind: 'virtualDom',
  setComponentState: (instance, state) => instance.setComponentState(state),
  title: 'Claude Code',
}

export { useMockData } from '../UseMockData/UseMockData.ts'
