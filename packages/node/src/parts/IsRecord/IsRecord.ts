import type { UnknownRecord } from '../AppServerSettings/AppServerSettings.ts'

export const isRecord = (value: unknown): value is UnknownRecord =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)
