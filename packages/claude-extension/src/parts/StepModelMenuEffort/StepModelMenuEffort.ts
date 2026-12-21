// cspell:ignore ultracode

import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import { moveModelMenuSelection } from '../MoveModelMenuSelection/MoveModelMenuSelection.ts'

/**
Moves the highlight of the Model menu `delta` effort levels to the right, or
to the left for a negative delta, when an effort level is highlighted. The
highlight stops at the lowest and highest level. With a model or the Ultracode
switch highlighted, the highlight stays.
*/
export const stepModelMenuEffort = (items: readonly Pick<ModelMenuItem, 'group'>[], selectedIndex: number, delta: number): number => {
  if (items.length === 0) {
    return 0
  }
  const current = moveModelMenuSelection(selectedIndex, 0, items.length)
  if (items[current].group !== 'effort') {
    return current
  }
  const first = items.findIndex((item) => item.group === 'effort')
  const last = items.findLastIndex((item) => item.group === 'effort')
  return Math.min(Math.max(current + delta, first), last)
}
