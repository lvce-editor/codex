export const getResumedSessionId = (args: readonly string[]): string => {
  const index = args.indexOf('--resume')
  return index === -1 ? '' : args[index + 1] || ''
}
