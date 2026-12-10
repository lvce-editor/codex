export const asNullableString = (value: unknown): string | null =>
  typeof value === 'string' && value ? value : null
