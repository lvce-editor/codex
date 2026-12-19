import { getWorkspaceRelativePath } from '../GetWorkspaceRelativePath/GetWorkspaceRelativePath.ts'

/**
The attachment for a file or folder uri, such as from the Explorer: the path
relative to the workspace folder, with a trailing slash for folders, such as
src/ for the folder src. The Claude CLI reads an @ mention of a folder as a
listing of the folder. Returns an empty string for the workspace folder itself
and for files and folders outside of it.
*/
export const getAttachmentPath = (uri: string, isDirectory: boolean, workspaceFolder: string): string => {
  const trimmed = uri.endsWith('/') ? uri.slice(0, -1) : uri
  const path = getWorkspaceRelativePath(trimmed, workspaceFolder)
  if (!path) {
    return ''
  }
  return isDirectory ? `${path}/` : path
}
