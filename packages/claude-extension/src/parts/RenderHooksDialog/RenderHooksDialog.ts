import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { HookEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { HookGroup } from '../GetHookGroups/GetHookGroups.ts'
import type { HooksDialogState } from '../HooksDialog/HooksDialog.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getHookGroups } from '../GetHookGroups/GetHookGroups.ts'
import { hooksDialogTitle, hooksDocsLabel, hooksEmptyText, hooksEmptyTitle } from '../HooksDialog/HooksDialog.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderClosedDialog, renderDialog, type DialogOptions } from '../RenderDialog/RenderDialog.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderHookEntry = (hook: Readonly<HookEntry>): TreeNode => {
  const details = [
    ...(hook.matcher ? [span('ClaudeHooksItemMatcher', hook.matcher)] : []),
    ...(hook.type ? [span('ClaudeHooksItemType', hook.type)] : []),
  ]
  return div(
    'ClaudeHooksItem',
    [
      ...(details.length > 0 ? [div('ClaudeHooksItemDetails', details)] : []),
      element(VirtualDomElements.Code, 'ClaudeHooksItemText', [textNode(hook.text)]),
      ...(hook.source ? [span('ClaudeHooksItemSource', hook.source)] : []),
    ],
    { role: 'listitem' },
  )
}

export const renderHookGroup = (group: Readonly<HookGroup>): TreeNode => {
  const title = element(VirtualDomElements.H3, 'ClaudeHooksEventName', [textNode(group.name)])
  const summary = group.summary ? [span('ClaudeHooksEventSummary', group.summary)] : []
  return div('ClaudeHooksEvent', [
    div('ClaudeHooksEventHeader', [title, ...summary]),
    div('ClaudeHooksList', group.hooks.map(renderHookEntry), { ariaLabel: group.name, role: 'list' }),
  ])
}

const renderHooksEmpty = (): TreeNode =>
  div('ClaudeHooksEmpty', [paragraph('ClaudeHooksEmptyTitle', hooksEmptyTitle), paragraph('ClaudeHooksEmptyText', hooksEmptyText)])

const renderHooksError = (error: string): TreeNode => div('ClaudeHooksError', [textNode(error)], { role: 'alert' })

export const renderHooksContent = (dialog: Readonly<HooksDialogState>): TreeNode[] => {
  const { listing } = dialog
  if (!listing) {
    return [dialog.error ? renderHooksError(dialog.error) : paragraph('ClaudeHooksLoading', 'Loading hooks…')]
  }
  if (listing.error) {
    return [renderHooksError(listing.error)]
  }
  const groups = getHookGroups(listing)
  const updating = dialog.loading ? [paragraph('ClaudeHooksLoading', 'Updating…')] : []
  if (groups.length === 0) {
    return [renderHooksEmpty(), ...updating]
  }
  return [...groups.map(renderHookGroup), ...updating]
}

const hooksDialogOptions: DialogOptions = {
  classNames: {
    close: 'ClaudeHooksDialogClose',
    dialog: 'ClaudeHooksDialog',
    header: 'ClaudeHooksDialogHeader',
    title: 'ClaudeHooksDialogTitle',
  },
  closeName: 'closeHooksDialog',
  title: hooksDialogTitle,
}

/**
The Hooks dialog of the /hooks command, over the chat like the dialog of the
Claude Code VS Code extension: the hooks of the settings of the Claude CLI,
grouped by event, or an empty state.
See RenderDialog.
*/
export const renderHooksDialog = (dialog: Readonly<HooksDialogState>): TreeNode => {
  if (!dialog.visible) {
    return renderClosedDialog()
  }
  return renderDialog(hooksDialogOptions, [
    div('ClaudeHooksDialogBody', renderHooksContent(dialog)),
    div('ClaudeHooksDialogFooter', [button('openHooksDocs', hooksDocsLabel, 'ClaudeHooksLink')]),
  ])
}
