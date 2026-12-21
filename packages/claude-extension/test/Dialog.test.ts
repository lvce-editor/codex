import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { button } from '../src/parts/Button/Button.ts'
import { closedExportDialog, openExportDialog } from '../src/parts/ExportDialog/ExportDialog.ts'
import { closedFeedbackDialog } from '../src/parts/FeedbackDialog/FeedbackDialog.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { getDialogKeyContext } from '../src/parts/GetDialogKeyContext/GetDialogKeyContext.ts'
import { getFocusableNames, isFocusableNode } from '../src/parts/GetFocusableNames/GetFocusableNames.ts'
import { getNextFocusName } from '../src/parts/GetNextFocusName/GetNextFocusName.ts'
import { getPermissionModeCycleKeyContext, getSettingsKeyContext } from '../src/parts/GetSettingsKeyContext/GetSettingsKeyContext.ts'
import { closedHooksDialog } from '../src/parts/HooksDialog/HooksDialog.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isDialogOpen } from '../src/parts/IsDialogOpen/IsDialogOpen.ts'
import { render } from '../src/parts/Render/Render.ts'
import { getDialogControlSelector, renderClosedDialog, renderDialog } from '../src/parts/RenderDialog/RenderDialog.ts'
import { getDialogFocusableNames } from '../src/parts/RenderDialogs/RenderDialogs.ts'
import { closedUsagePanel } from '../src/parts/UsagePanel/UsagePanel.ts'

const options = {
  classNames: { close: 'TestClose', dialog: 'TestDialog', header: 'TestHeader', title: 'TestTitle' },
  closeName: 'closeTest',
  title: 'Test dialog',
}

const withUsagePanel = (overrides: Readonly<Partial<ClaudeViewState>> = {}): ClaudeViewState => ({
  ...createInitialState(),
  usagePanel: { ...closedUsagePanel, visible: true },
  ...overrides,
})

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

test('renders a dialog with a title and a close button over a dimmed overlay', () => {
  const nodes = flatten(renderDialog(options, [button('testAction', 'Action', 'TestAction')]))
  expect(nodes[0]).toMatchObject({ className: 'ClaudeDialogOverlay' })
  expect(nodes[1]).toMatchObject({
    ariaLabel: 'Test dialog',
    ariaModal: true,
    className: 'ClaudeDialog TestDialog',
    role: 'dialog',
    tabIndex: 0,
  })
  expect(nodes.find((node) => node.className === 'ClaudeDialogTitle TestTitle')).toMatchObject({ type: VirtualDomElements.H2 })
  expect(nodes.some((node) => node.text === 'Test dialog')).toBe(true)
  expect(nodes.find((node) => node.name === 'closeTest')).toMatchObject({
    ariaLabel: 'Close',
    className: 'ClaudeDialogClose TestClose',
    onClick: 'handleClick',
  })
})

test('the controls of a dialog report their focus', () => {
  const nodes = flatten(renderDialog(options, [button('testAction', 'Action', 'TestAction')]))
  for (const name of ['closeTest', 'testAction']) {
    expect(nodes.find((node) => node.name === name)).toMatchObject({ onBlur: 'handleBlur', onFocus: 'handleFocus' })
  }
  expect(nodes[1]).not.toHaveProperty('onFocus')
})

test('a closed dialog keeps an empty hidden overlay', () => {
  expect(flatten(renderClosedDialog())).toStrictEqual([expect.objectContaining({ childCount: 0, className: 'ClaudeDialogOverlayHidden' })])
})

test('the view keeps one overlay per dialog, so that opening one does not shift the nodes', () => {
  expect(findByClass(createInitialState(), 'ClaudeDialogOverlayHidden')).toHaveLength(7)
  expect(findByClass(createInitialState(), 'ClaudeDialogOverlay')).toHaveLength(0)
  const state = withUsagePanel()
  expect(findByClass(state, 'ClaudeDialogOverlayHidden')).toHaveLength(6)
  expect(findByClass(state, 'ClaudeDialogOverlay')).toHaveLength(1)
})

test('only enabled buttons and text fields with a name are focusable', () => {
  expect(isFocusableNode({ name: 'a', type: VirtualDomElements.Button })).toBe(true)
  expect(isFocusableNode({ name: 'a', type: VirtualDomElements.TextArea })).toBe(true)
  expect(isFocusableNode({ name: 'a', type: VirtualDomElements.Input })).toBe(true)
  expect(isFocusableNode({ disabled: true, name: 'a', type: VirtualDomElements.Button })).toBe(false)
  expect(isFocusableNode({ name: '', type: VirtualDomElements.Button })).toBe(false)
  expect(isFocusableNode({ name: 'a', type: VirtualDomElements.Div })).toBe(false)
})

test('lists the focusable controls in document order', () => {
  const controls = [button('first', 'First', 'A'), button('second', 'Second', 'B')]
  const dialog = renderDialog(options, controls)
  expect(getFocusableNames(dialog)).toStrictEqual(['closeTest', 'first', 'second'])
  expect(getFocusableNames(renderClosedDialog())).toStrictEqual([])
})

test('Tab and Shift+Tab cycle through the controls and wrap around', () => {
  const names = ['close', 'copy', 'save']
  expect(getNextFocusName(names, 'close', 1)).toBe('copy')
  expect(getNextFocusName(names, 'save', 1)).toBe('close')
  expect(getNextFocusName(names, 'close', -1)).toBe('save')
  expect(getNextFocusName(names, 'copy', -1)).toBe('close')
})

test('Tab focuses the first control and Shift+Tab the last one when the focus is on none of them', () => {
  const names = ['close', 'copy', 'save']
  expect(getNextFocusName(names, '', 1)).toBe('close')
  expect(getNextFocusName(names, 'prompt', 1)).toBe('close')
  expect(getNextFocusName(names, '', -1)).toBe('save')
  expect(getNextFocusName([], '', 1)).toBe('')
})

test('the focusable controls of the open dialog skip disabled buttons', () => {
  expect(getDialogFocusableNames(createInitialState())).toStrictEqual([])
  expect(getDialogFocusableNames(withUsagePanel())).toStrictEqual(['closeUsagePanel', 'openUsagePage'])
  // The empty chat can be neither copied nor saved.
  expect(getDialogFocusableNames({ ...createInitialState(), exportDialog: openExportDialog('') })).toStrictEqual([
    'closeExportDialog',
    'doneExportDialog',
  ])
  expect(getDialogFocusableNames({ ...createInitialState(), exportDialog: openExportDialog('chat') })).toStrictEqual([
    'closeExportDialog',
    'copyExport',
    'saveExport',
    'doneExportDialog',
  ])
  // Send is disabled while the feedback is empty.
  expect(getDialogFocusableNames({ ...createInitialState(), feedbackDialog: { ...closedFeedbackDialog, visible: true } })).toStrictEqual([
    'closeFeedbackDialog',
    'feedbackDialogText',
    'cancelFeedbackDialog',
  ])
})

test('selects a control of the open dialog', () => {
  expect(getDialogControlSelector('closeUsagePanel')).toBe('.ClaudeDialog [name="closeUsagePanel"]')
})

test('a dialog is open while any of the dialogs over the chat is visible', () => {
  const state = createInitialState()
  expect(isDialogOpen(state)).toBe(false)
  expect(getDialogKeyContext(state)).toStrictEqual({ 'claude.dialogFocus': false })
  for (const open of [
    { usagePanel: { ...closedUsagePanel, visible: true } },
    { feedbackDialog: { ...closedFeedbackDialog, visible: true } },
    { exportDialog: { ...closedExportDialog, visible: true } },
    { hooksDialog: { ...closedHooksDialog, visible: true } },
  ]) {
    expect(isDialogOpen({ ...state, ...open })).toBe(true)
    expect(getDialogKeyContext({ ...state, ...open })).toStrictEqual({ 'claude.dialogFocus': true })
  }
})

test('Escape closes an open dialog instead of stopping Claude, and the prompt keys do not apply', () => {
  const running = withUsagePanel({ activeRunId: 'run-1', composerFocused: true })
  expect(getSettingsKeyContext(running)).toStrictEqual({
    'claude.composerFocus': false,
    'claude.enterSends': false,
    'claude.escapeStops': false,
    'claude.reopenClosedSessionShortcut': false,
  })
  expect(getSettingsKeyContext({ ...running, usagePanel: closedUsagePanel })['claude.escapeStops']).toBe(true)
})

test('Shift+Tab moves the focus in an open dialog instead of cycling the mode', () => {
  const state = withUsagePanel({ composerFocused: true })
  expect(getPermissionModeCycleKeyContext(state)).toStrictEqual({ 'claude.permissionModeCycle': false })
  expect(getPermissionModeCycleKeyContext({ ...state, usagePanel: closedUsagePanel })).toStrictEqual({ 'claude.permissionModeCycle': true })
})
