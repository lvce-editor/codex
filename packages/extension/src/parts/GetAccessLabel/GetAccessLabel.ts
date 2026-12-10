import type { AccessSelection } from '../AccessModes/AccessModes.ts'
import { sandboxLabels } from '../AccessModes/AccessModes.ts'
import { findAccessMode } from '../FindAccessMode/FindAccessMode.ts'
import { getCurrentAccessMode } from '../GetCurrentAccessMode/GetCurrentAccessMode.ts'

export const getAccessLabel = (state: Readonly<AccessSelection>): string => {
  const mode = findAccessMode(getCurrentAccessMode(state))
  if (mode) {
    return mode.label
  }
  if (!state.settings) {
    return ''
  }
  const { sandboxMode } = state.settings
  return (sandboxMode && sandboxLabels[sandboxMode]) || 'Default access'
}
