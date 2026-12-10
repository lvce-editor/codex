import { minute } from '../PromptCache/PromptCache.ts'

export const getMinutesLeft = (expiresAt: number, now: number): number =>
  Math.ceil((expiresAt - now) / minute)
