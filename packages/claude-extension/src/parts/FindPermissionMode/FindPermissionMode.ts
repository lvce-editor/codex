import type { PermissionMode } from '../PermissionModes/PermissionModes.ts'
import { permissionModes } from '../PermissionModes/PermissionModes.ts'

export const findPermissionMode = (id: string): PermissionMode | undefined =>
  permissionModes.find((mode) => mode.id === id)
