// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getModelItemId, getModelItemKey } from '../GetModelItemKey/GetModelItemKey.ts'
import { span } from '../Span/Span.ts'

/**
One model row of the Model menu: the name of the model with its description
below. The chosen model has the check mark.
*/
export const renderModelItem = (item: Readonly<ModelMenuItem>, selected: boolean): TreeNode => {
  const key = getModelItemKey(item)
  const className = [
    'ClaudeMenuItem',
    'ClaudeModelItem',
    ...(selected ? ['ClaudeMenuItemSelected', 'ClaudeModelItemSelected'] : []),
    ...(item.checked ? ['ClaudeModelItemChecked'] : []),
  ]
  const text = [span('ClaudeModelItemLabel', item.label), ...(item.description ? [span('ClaudeModelItemDescription', item.description)] : [])]
  return element(
    VirtualDomElements.Button,
    className.join(' '),
    [div('ClaudeModelItemText', text), ...(item.checked ? [span('ClaudeModelItemCheck', '✓')] : [])],
    {
      ariaChecked: item.checked,
      id: getModelItemId(key),
      name: `modelChoice:${key}`,
      onClick: 'handleClick',
      role: 'menuitemradio',
      tabIndex: -1,
      title: item.description ? `${item.label}: ${item.description}` : item.label,
    },
  )
}
