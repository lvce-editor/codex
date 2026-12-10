import { planNames } from '../Notices/Notices.ts'

export const getPlanName = (subscriptionType: string): string =>
  planNames[subscriptionType] ||
  subscriptionType.charAt(0).toUpperCase() + subscriptionType.slice(1)
