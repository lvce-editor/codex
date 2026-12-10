import { resolveCwd } from '../ResolveCwd/ResolveCwd.ts'

export const resolveWorkspaceFolder = (cwd: string): string =>
  resolveCwd(cwd) || ''
