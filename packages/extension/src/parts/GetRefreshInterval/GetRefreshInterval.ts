import { getPreference } from '@lvce-editor/api'

export const getRefreshInterval = async (): Promise<number> => {
  const value = await getPreference('codex.refreshInterval')
  return typeof value === 'number' && value >= 250 ? value : 1000
}
