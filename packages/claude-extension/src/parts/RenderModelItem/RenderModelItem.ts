// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { getModelItemId, getModelItemKey } from '../GetModelItemKey/GetModelItemKey.ts'
import { span } from '../Span/Span.ts'

/**
One row of the Model menu. The chosen model or effort has the check mark.
*/
export const renderModelItem = (item: Readonly<ModelMenuItem>, selected: boolean): TreeNode => {
  const key = getModelItemKey(item)
  const className = ['ClaudeModelItem', ...(selected ? ['ClaudeModelItemSelected'] : []), ...(item.checked ? ['ClaudeModelItemChecked'] : [])]
  return element(
    VirtualDomElements.Button,
    className.join(' '),
    [span('ClaudeModelItemLabel', item.label), ...(item.checked ? [span('ClaudeModelItemCheck', '✓')] : [])],
    {
      ariaChecked: item.checked,
      id: getModelItemId(key),
      name: `modelChoice:${key}`,
      onClick: 'handleClick',
      role: 'menuitemradio',
      tabIndex: -1,
    },
  )
}
