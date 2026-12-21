// cspell:ignore ultracode

import type { ModelMenuItem, ResolvedModels } from '../ClaudeModels/ClaudeModels.ts'
import { claudeEfforts, claudeModels, defaultModelLabel, ultracodeLabel } from '../ClaudeModels/ClaudeModels.ts'
import { getModelDisplayName } from '../GetModelDisplayName/GetModelDisplayName.ts'

const getModelLabel = (value: string, label: string, resolvedModels: ResolvedModels): string => {
  if (!value) {
    return defaultModelLabel
  }
  const resolved = resolvedModels[value]
  return resolved ? getModelDisplayName(resolved) : label
}

/**
The items of the Model menu: the models, the effort levels, then the Ultracode
switch. ArrowUp and ArrowDown move through the groups in this order, with the
effort levels as one row, see moveModelMenuRow. Like in the Claude
Code VS Code extension, the default model is described with the model that it
resolved to.
*/
export const getModelMenuItems = (
  selectedModel: string,
  selectedEffort: string,
  resolvedModels: ResolvedModels = {},
  selectedUltracode = false,
): readonly ModelMenuItem[] => [
  ...claudeModels.map((model) => {
    const resolvedDefault = model.value ? '' : resolvedModels['']
    return {
      checked: model.value === selectedModel,
      description: resolvedDefault ? getModelDisplayName(resolvedDefault) : model.description,
      group: 'model' as const,
      label: getModelLabel(model.value, model.label, resolvedModels),
      value: model.value,
    }
  }),
  ...claudeEfforts.map((effort) => ({
    checked: effort.value === selectedEffort,
    description: '',
    group: 'effort' as const,
    label: effort.label,
    value: effort.value,
  })),
  {
    checked: selectedUltracode,
    description: '',
    group: 'ultracode' as const,
    label: ultracodeLabel,
    value: 'on',
  },
]
