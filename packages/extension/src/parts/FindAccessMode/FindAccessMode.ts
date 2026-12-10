import type { AccessMode } from '../AccessModes/AccessModes.ts'
import { accessModes } from '../AccessModes/AccessModes.ts'

export const findAccessMode = (id: string): AccessMode | undefined =>
  accessModes.find((mode) => mode.id === id)
