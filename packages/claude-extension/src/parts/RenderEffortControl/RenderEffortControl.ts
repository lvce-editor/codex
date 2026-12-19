// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getModelItemId, getModelItemKey } from '../GetModelItemKey/GetModelItemKey.ts'
import { span } from '../Span/Span.ts'

const renderEffortStep = (item: Readonly<ModelMenuItem>, selected: boolean, filled: boolean): TreeNode => {
  const key = getModelItemKey(item)
  const className = [
    'ClaudeModelEffortStep',
    ...(filled ? ['ClaudeModelEffortStepFilled'] : []),
    ...(item.checked ? ['ClaudeModelEffortStepChecked'] : []),
    ...(selected ? ['ClaudeModelEffortStepSelected'] : []),
  ]
  return element(VirtualDomElements.Button, className.join(' '), [], {
    ariaChecked: item.checked,
    ariaLabel: item.label,
    id: getModelItemId(key),
    name: `modelChoice:${key}`,
    onClick: 'handleClick',
    role: 'menuitemradio',
    tabIndex: -1,
    title: item.label,
  })
}

/**
The effort levels of the Model menu as one compact row, "Effort (Medium)"
with a step for each level, like the effort slider of the Claude Code VS Code
extension. The steps up to the chosen level are filled.

`selectedIndex` is the highlighted step, or -1 when a model row is
highlighted.
*/
export const renderEffortControl = (items: readonly ModelMenuItem[], selectedIndex: number): TreeNode => {
  const checkedIndex = items.findIndex((item) => item.checked)
  const checked = items[checkedIndex] as ModelMenuItem | undefined
  return div('ClaudeModelEffort', [
    div('ClaudeModelEffortHeader', [
      span('ClaudeModelEffortLabel', 'Effort'),
      ...(checked ? [span('ClaudeModelEffortValue', `(${checked.label})`)] : []),
    ]),
    div(
      'ClaudeModelEffortSteps',
      items.map((item, index) => renderEffortStep(item, index === selectedIndex, index <= checkedIndex)),
      { ariaLabel: 'Effort', role: 'group' },
    ),
  ])
}
