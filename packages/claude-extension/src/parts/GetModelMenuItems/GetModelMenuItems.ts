import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import { claudeEfforts, claudeModels } from '../ClaudeModels/ClaudeModels.ts'

/**
The rows of the Model menu: the models, then the effort levels. Arrow keys move
through both groups in this order.
*/
export const getModelMenuItems = (selectedModel: string, selectedEffort: string): readonly ModelMenuItem[] => [
  ...claudeModels.map((model) => ({
    checked: model.value === selectedModel,
    group: 'model' as const,
    label: model.label,
    value: model.value,
  })),
  ...claudeEfforts.map((effort) => ({
    checked: effort.value === selectedEffort,
    group: 'effort' as const,
    label: effort.label,
    value: effort.value,
  })),
]
