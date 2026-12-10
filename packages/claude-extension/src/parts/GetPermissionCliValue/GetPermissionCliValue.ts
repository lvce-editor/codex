import { findPermissionMode } from '../FindPermissionMode/FindPermissionMode.ts'

/**
The `--permission-mode` value for a new prompt. It is only sent when a mode was
chosen in the picker, otherwise the CLI keeps its own default.
*/
export const getPermissionCliValue = (
  selectedPermissionMode: string,
): string | undefined => findPermissionMode(selectedPermissionMode)?.cliValue
