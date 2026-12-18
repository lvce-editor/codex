// cspell:ignore xhigh

/**
The model choices of the Model menu. Each value is a model alias of the Claude
CLI, which always uses its latest model of that family. The empty value is the
CLI's default model, which the extension leaves out of the arguments.
*/
export interface ClaudeModel {
  readonly label: string
  readonly value: string
}

export interface ClaudeEffort {
  readonly label: string
  readonly value: string
}

export type ModelMenuGroup = 'effort' | 'model'

export interface ModelMenuItem {
  readonly checked: boolean
  readonly group: ModelMenuGroup
  readonly label: string
  readonly value: string
}

export interface ModelMenuState {
  readonly selectedIndex: number
  readonly visible: boolean
}

export const claudeModels: readonly ClaudeModel[] = [
  { label: 'Default', value: '' },
  { label: 'Fable', value: 'fable' },
  { label: 'Opus', value: 'opus' },
  { label: 'Sonnet', value: 'sonnet' },
]

export const claudeEfforts: readonly ClaudeEffort[] = [
  { label: 'Default', value: '' },
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Extra high', value: 'xhigh' },
  { label: 'Max', value: 'max' },
]

export const modelMenuTitle = 'Model'

export const closedModelMenu: ModelMenuState = {
  selectedIndex: 0,
  visible: false,
}

export const findClaudeModel = (value: string): ClaudeModel | undefined => claudeModels.find((model) => model.value === value)

export const findClaudeEffort = (value: string): ClaudeEffort | undefined => claudeEfforts.find((effort) => effort.value === value)
