import { getWorkspaceRelativePath } from '../GetWorkspaceRelativePath/GetWorkspaceRelativePath.ts'

/**
The path of a file tool input as the tool card shows it: relative to the
workspace folder, such as src/a.ts, or the path itself for a file outside of
the workspace or a relative path that cannot be made relative.
*/
export const getToolPathSummary = (path: string, cwd: string): string => getWorkspaceRelativePath(path, cwd) || path
