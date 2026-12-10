import { getPreference } from '@lvce-editor/api'

export const getExecutable = async (explicit?: string): Promise<string> => {
  if (explicit) {
    return explicit
  }
  const preference = await getPreference('codex.path')
  return typeof preference === 'string' && preference ? preference : 'codex'
}
