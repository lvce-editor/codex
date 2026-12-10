export const isAuthStatus = (args: readonly string[]): boolean =>
  args[0] === 'auth' && args[1] === 'status'
