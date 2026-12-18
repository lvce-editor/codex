import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'

/**
Names one row of the Model menu, such as "model:opus" or "effort:default". The
name is used for clicks and for the DOM id of the row.
*/
export const getModelItemKey = (item: Readonly<Pick<ModelMenuItem, 'group' | 'value'>>): string => `${item.group}:${item.value || 'default'}`

export const getModelItemId = (key: string): string => `ClaudeModelItem-${key.replace(':', '-')}`
