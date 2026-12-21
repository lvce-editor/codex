import { getToolFileUri } from '../GetToolFileUri/GetToolFileUri.ts'

const windowsPathPattern = /^[a-z]:[\\/]/i

/**
The uri of a plan file, such as file:///home/a/.claude/plans/add-multiply.md.
Plan files are in the home folder of the user, outside of the workspace, so an
absolute path becomes a file uri as is. A relative path is relative to the
workspace folder; it is empty when no folder is open.
*/
export const getPlanFileUri = (path: string, workspaceFolder: string, workspaceFolderUri: string): string => {
  const normalized = path.replaceAll('\\', '/')
  if (normalized.startsWith('/') || windowsPathPattern.test(path)) {
    const segments = normalized.split('/').filter((segment) => segment !== '')
    const encoded = segments.map((segment, index) => (index === 0 && windowsPathPattern.test(path) ? segment : encodeURIComponent(segment)))
    return `file:///${encoded.join('/')}`
  }
  return getToolFileUri(path, workspaceFolder, workspaceFolderUri)
}
