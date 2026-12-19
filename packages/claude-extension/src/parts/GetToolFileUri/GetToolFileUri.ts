import { getWorkspaceRelativePath } from '../GetWorkspaceRelativePath/GetWorkspaceRelativePath.ts'

const absolutePathRegex = /^(\/|[a-z]:[\\/])/i

/**
The uri of a file of a tool call, such as file:///home/a/src/math.js, from the
path in its input. A relative path is relative to the workspace folder. Returns
an empty string when the file is outside of the workspace folder, when the path
climbs out of it with .. segments, or when no folder is open.
*/
export const getToolFileUri = (path: string, workspaceFolder: string, workspaceFolderUri: string): string => {
  if (!path || !workspaceFolderUri) {
    return ''
  }
  const relative = absolutePathRegex.test(path) ? getWorkspaceRelativePath(path, workspaceFolder) : path.replaceAll('\\', '/')
  const segments = relative.split('/').filter((segment) => segment !== '.')
  if (!relative || segments.some((segment) => segment === '' || segment === '..')) {
    return ''
  }
  const root = workspaceFolderUri.endsWith('/') ? workspaceFolderUri.slice(0, -1) : workspaceFolderUri
  return `${root}/${segments.map(encodeURIComponent).join('/')}`
}
