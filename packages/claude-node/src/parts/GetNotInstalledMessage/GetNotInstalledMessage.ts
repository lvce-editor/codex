export const getNotInstalledMessage = (executable: string): string =>
  `Could not find the Claude CLI at "${executable}". Install Claude Code or set the claude.path setting.`
