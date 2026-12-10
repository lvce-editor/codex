import { schemeRegex } from '../Workspace/Workspace.ts'

/**
The lowercase scheme of a workspace uri, or an empty string for a path.
*/
export const getWorkspaceScheme = (uri: string): string => {
  const match = schemeRegex.exec(uri)
  return match ? match[1].toLowerCase() : ''
}
