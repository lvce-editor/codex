const planFilePattern = /(^|\/)\.claude\/plans\/[^/]+\.md$/

/**
Whether a path is a plan file of the Claude CLI, such as
/home/a/.claude/plans/add-multiply.md. In plan mode, Claude writes its plan
there before it calls the ExitPlanMode tool.
*/
export const isPlanFilePath = (path: string): boolean => planFilePattern.test(path.replaceAll('\\', '/'))
