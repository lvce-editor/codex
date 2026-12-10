export const asOptionalString = (value: unknown): string | undefined =>
  typeof value === 'string' && value ? value : undefined
