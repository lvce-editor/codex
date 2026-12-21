// cspell:ignore menuitemcheckbox ultracode

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getModelItemId, getModelItemKey } from '../GetModelItemKey/GetModelItemKey.ts'
import { span } from '../Span/Span.ts'

/**
The on/off switch of the Ultracode rows of the Model menu and the / menu.
*/
export const renderModelSwitch = (checked: boolean): TreeNode => div(checked ? 'ClaudeModelSwitch ClaudeModelSwitchOn' : 'ClaudeModelSwitch', [])

/**
The Ultracode row of the Model menu, below the effort levels: its label with an
on/off switch. Like the other rows, a click or Enter toggles it.
*/
export const renderUltracodeItem = (item: Readonly<ModelMenuItem>, selected: boolean): TreeNode => {
  const key = getModelItemKey(item)
  const className = ['ClaudeMenuItem', 'ClaudeModelUltracode', ...(selected ? ['ClaudeMenuItemSelected', 'ClaudeModelUltracodeSelected'] : [])]
  return element(VirtualDomElements.Button, className.join(' '), [span('ClaudeModelUltracodeLabel', item.label), renderModelSwitch(item.checked)], {
    ariaChecked: item.checked,
    id: getModelItemId(key),
    name: `modelChoice:${key}`,
    onClick: 'handleClick',
    role: 'menuitemcheckbox',
    tabIndex: -1,
    title: item.label,
  })
}
