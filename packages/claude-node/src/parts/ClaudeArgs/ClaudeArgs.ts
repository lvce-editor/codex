/**
Permission modes the Claude CLI accepts from the picker. `bypassPermissions`
and `dontAsk` are deliberately not offered by the extension, so the RPC
boundary rejects them.
*/
export const permissionModes: readonly string[] = [
  'acceptEdits',
  'auto',
  'default',
  'plan',
]

export const getClaudeArgs = (
  sessionId?: string,
  permissionMode?: string,
): readonly string[] => {
  if (permissionMode && !permissionModes.includes(permissionMode)) {
    throw new Error(`Unknown permission mode: ${permissionMode}`)
  }
  return [
    '-p',
    '--output-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
    ...(permissionMode ? ['--permission-mode', permissionMode] : []),
    ...(sessionId ? ['--resume', sessionId] : []),
  ]
}
