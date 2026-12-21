// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getModelItemId, getModelItemKey } from '../GetModelItemKey/GetModelItemKey.ts'
import { span } from '../Span/Span.ts'

/**
How the steps of an effort control are named: the DOM id and the click name
of a step, from its key such as "effort:high". The Model menu and the / menu
each show an effort control, with different names.
*/
export interface EffortControlNames {
  readonly getId: (key: string) => string
  readonly getName: (key: string) => string
}

export const modelMenuEffortNames: EffortControlNames = {
  getId: getModelItemId,
  getName: (key) => `modelChoice:${key}`,
}

const renderEffortStep = (item: Readonly<ModelMenuItem>, selected: boolean, filled: boolean, names: EffortControlNames): TreeNode => {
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
    id: names.getId(key),
    name: names.getName(key),
    onClick: 'handleClick',
    // A press on a step starts a drag along the slider, see EffortDrag.
    onPointerDown: 'handleEffortPointerDown',
    role: 'menuitemradio',
    tabIndex: -1,
    title: item.label,
  })
}

/**
The effort levels of the Model menu as one compact row, "Effort (Medium)"
with a step for each level, like the effort slider of the Claude Code VS Code
extension. The steps up to the chosen level are filled. A click on a step
chooses its level, and a drag along the steps moves the level with the pointer.

`selectedIndex` is the highlighted step, or -1 when a model row is
highlighted.
*/
export const renderEffortControl = (
  items: readonly ModelMenuItem[],
  selectedIndex: number,
  names: EffortControlNames = modelMenuEffortNames,
): TreeNode => {
  const checkedIndex = items.findIndex((item) => item.checked)
  const checked = items[checkedIndex] as ModelMenuItem | undefined
  return div('ClaudeModelEffort', [
    div('ClaudeModelEffortHeader', [
      span('ClaudeModelEffortLabel', 'Effort'),
      ...(checked ? [span('ClaudeModelEffortValue', `(${checked.label})`)] : []),
    ]),
    div(
      'ClaudeModelEffortSteps',
      items.map((item, index) => renderEffortStep(item, index === selectedIndex, index <= checkedIndex, names)),
      { ariaLabel: 'Effort', role: 'group' },
    ),
  ])
}
