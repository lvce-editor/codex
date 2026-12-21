// cspell:ignore ultracode

import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import { moveModelMenuSelection } from '../MoveModelMenuSelection/MoveModelMenuSelection.ts'

// The first item of each row: each model and the Ultracode switch is a row of
// its own, the effort levels share one row.
const getRowStarts = (items: readonly Pick<ModelMenuItem, 'group'>[]): readonly number[] =>
  items.map((_item, index) => index).filter((index) => items[index].group !== 'effort' || items[index - 1]?.group !== 'effort')

const getRowOf = (rowStarts: readonly number[], index: number): number => rowStarts.findLastIndex((start) => start <= index)

/**
Moves the highlight of the Model menu by `delta` rows, wrapping around at both
ends. Like the effort slider of the Claude Code VS Code extension, the effort
levels are one row: ArrowUp and ArrowDown move over it in one step and land on
the chosen effort level, and ArrowLeft and ArrowRight change the level, see
stepModelMenuEffort.
*/
export const moveModelMenuRow = (items: readonly Pick<ModelMenuItem, 'checked' | 'group'>[], selectedIndex: number, delta: number): number => {
  if (items.length === 0) {
    return 0
  }
  const rowStarts = getRowStarts(items)
  const current = getRowOf(rowStarts, moveModelMenuSelection(selectedIndex, 0, items.length))
  const target = rowStarts[moveModelMenuSelection(current, delta, rowStarts.length)]
  if (items[target].group !== 'effort') {
    return target
  }
  const checked = items.findIndex((item, index) => index >= target && item.group === 'effort' && item.checked)
  return checked === -1 ? target : checked
}
