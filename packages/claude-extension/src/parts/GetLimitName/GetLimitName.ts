import { limitNames } from '../Notices/Notices.ts'

export const getLimitName = (rateLimitType: string): string =>
  limitNames[rateLimitType] || 'usage limit'
