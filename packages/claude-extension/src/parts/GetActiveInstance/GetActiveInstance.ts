import { activeInstances, type ActiveClaudeViewInstance } from '../CreateInstance/CreateInstance.ts'

/**
The Claude view that the user used last, or undefined when no Claude view is
open.
*/
export const getActiveInstance = (): ActiveClaudeViewInstance | undefined => [...activeInstances].at(-1)
