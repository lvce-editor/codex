import { claudeEfforts } from '../ClaudeModels/ClaudeModels.ts'
import { getModelChoice } from '../GetModelChoice/GetModelChoice.ts'

/**
A drag on the steps of an effort slider, in the / menu or in the Model menu.

The view gets no pointer position inside the slider, only `clientX`, so the
drag is relative: the level moves one step for each `pitch` pixels from where
the pointer went down, like the thumb of a slider keeps where it was grabbed.
`moved` is true once the drag chose another level than the pressed step; the
click that ends such a drag is then not a choice of the pressed step.
*/
export interface EffortDrag {
  readonly menu: 'model' | 'slash'
  readonly moved: boolean
  readonly pitch: number
  readonly startIndex: number
  readonly startX: number
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/**
The distance between the centers of neighboring steps, from the left offsets
of the pressed step and of its neighbors. The first step has no previous
neighbor and the last step has no next neighbor.
*/
export const getEffortStepPitch = (offsetLeft: unknown, previousOffsetLeft: unknown, nextOffsetLeft: unknown): number => {
  if (!isNumber(offsetLeft)) {
    return 0
  }
  if (isNumber(nextOffsetLeft) && nextOffsetLeft > offsetLeft) {
    return nextOffsetLeft - offsetLeft
  }
  if (isNumber(previousOffsetLeft) && previousOffsetLeft < offsetLeft) {
    return offsetLeft - previousOffsetLeft
  }
  return 0
}

const getEffortDragMenu = (name: string): EffortDrag['menu'] | undefined => {
  if (name.startsWith('slashChoice:')) {
    return 'slash'
  }
  if (name.startsWith('modelChoice:')) {
    return 'model'
  }
  return undefined
}

/**
Starts a drag on a step of an effort slider, such as `slashChoice:effort:high`
or `modelChoice:effort:default`. Returns undefined for other names or when the
steps have no measurable layout.
*/
export const startEffortDrag = (
  name: unknown,
  clientX: unknown,
  offsetLeft: unknown,
  previousOffsetLeft: unknown,
  nextOffsetLeft: unknown,
): EffortDrag | undefined => {
  if (typeof name !== 'string' || !isNumber(clientX)) {
    return undefined
  }
  const menu = getEffortDragMenu(name)
  if (!menu) {
    return undefined
  }
  const choice = getModelChoice(name.slice(name.indexOf(':') + 1))
  if (choice?.group !== 'effort') {
    return undefined
  }
  const startIndex = claudeEfforts.findIndex((effort) => effort.value === choice.value)
  const pitch = getEffortStepPitch(offsetLeft, previousOffsetLeft, nextOffsetLeft)
  if (startIndex === -1 || pitch <= 0) {
    return undefined
  }
  return { menu, moved: false, pitch, startIndex, startX: clientX }
}

/**
The effort level under a pointer at `clientX` during a drag. It stops at the
default level and at the highest level.
*/
export const getEffortDragValue = (drag: Readonly<EffortDrag>, clientX: number): string => {
  const delta = Math.round((clientX - drag.startX) / drag.pitch)
  const index = Math.min(claudeEfforts.length - 1, Math.max(0, drag.startIndex + delta))
  return claudeEfforts[index].value
}

/**
Moves a drag to `clientX`: the dragged level and whether the drag left the
pressed step.
*/
export const moveEffortDrag = (drag: Readonly<EffortDrag>, clientX: unknown): { readonly drag: EffortDrag; readonly value: string } | undefined => {
  if (!isNumber(clientX)) {
    return undefined
  }
  const value = getEffortDragValue(drag, clientX)
  const moved = drag.moved || value !== claudeEfforts[drag.startIndex].value
  return { drag: moved === drag.moved ? drag : { ...drag, moved }, value }
}
