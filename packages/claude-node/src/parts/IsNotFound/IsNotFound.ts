export const isNotFound = (error: unknown): boolean =>
  Boolean(error) &&
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === 'ENOENT'
