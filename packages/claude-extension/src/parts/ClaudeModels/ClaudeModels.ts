// cspell:ignore xhigh ultracode

/**
The model choices of the Model menu. Each value is a model alias of the Claude
CLI, which always uses its latest model of that family. The empty value is the
CLI's default model, which the extension leaves out of the arguments.
*/
export interface ClaudeModel {
  // What the model is good at, shown below its name, like in the Model menu
  // of the Claude Code VS Code extension.
  readonly description: string
  readonly label: string
  readonly value: string
}

export interface ClaudeEffort {
  readonly label: string
  readonly value: string
}

export type ModelMenuGroup = 'effort' | 'model' | 'ultracode'

export interface ModelMenuItem {
  readonly checked: boolean
  // Shown below the label of a model, or an empty string for effort levels and
  // the Ultracode switch.
  readonly description: string
  readonly group: ModelMenuGroup
  readonly label: string
  readonly value: string
}

/**
The models that the Claude CLI resolved the model choices to, such as
`claude-opus-5-5`. A prompt reports the model of its choice in its init event,
and the initialize response names the models before the first prompt. The
empty key is the default model of the CLI.
*/
export type ResolvedModels = Readonly<Partial<Record<string, string>>>

export interface ModelMenuState {
  readonly selectedIndex: number
  readonly visible: boolean
}

export const defaultModelLabel = 'Default (recommended)'

export const claudeModels: readonly ClaudeModel[] = [
  { description: 'The default model of the Claude CLI', label: 'Default', value: '' },
  { description: 'For complex work and everyday tasks', label: 'Opus', value: 'opus' },
  { description: 'For your toughest challenges', label: 'Fable', value: 'fable' },
  { description: 'Most efficient for simpler tasks', label: 'Sonnet', value: 'sonnet' },
  { description: 'Fastest for quick answers', label: 'Haiku', value: 'haiku' },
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

// The Ultracode switch below the effort levels, like the switch of the Claude
// Code VS Code extension. It is on for a prompt when the CLI setting is on.
export const ultracodeLabel = 'Ultracode'

export const closedModelMenu: ModelMenuState = {
  selectedIndex: 0,
  visible: false,
}

export const findClaudeModel = (value: string): ClaudeModel | undefined => claudeModels.find((model) => model.value === value)

export const findClaudeEffort = (value: string): ClaudeEffort | undefined => claudeEfforts.find((effort) => effort.value === value)
