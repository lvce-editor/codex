import type { AccessSelection } from '../AccessModes/AccessModes.ts'
import { accessModes } from '../AccessModes/AccessModes.ts'
import { getCurrentAccessMode } from '../GetCurrentAccessMode/GetCurrentAccessMode.ts'

/**
The index of the item that the access menu highlights when it opens: the
current mode, otherwise the first mode.
*/
export const getInitialAccessIndex = (
  state: Readonly<AccessSelection>,
): number =>
  Math.max(
    0,
    accessModes.findIndex((mode) => mode.id === getCurrentAccessMode(state)),
  )
