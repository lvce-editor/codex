import { getModelDisplayName } from '../GetModelDisplayName/GetModelDisplayName.ts'

/**
The notice for a prompt that chose fast mode, from the fast mode state that the
init event of the Claude CLI reports. Like the Claude Code VS Code extension, a
model without fast mode answers at standard speed instead of failing, so the
notice is short information and no error. Empty while fast mode is on or its
state is unknown.
*/
export const getFastModeNotice = (fastModeState: string, model: string): string => {
  if (fastModeState !== 'off') {
    return ''
  }
  const modelName = model ? getModelDisplayName(model) : 'this model'
  return `Fast mode is not available for ${modelName}. Claude answers at standard speed.`
}
