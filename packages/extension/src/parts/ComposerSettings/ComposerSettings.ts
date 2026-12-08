// cspell:ignore xhigh
import type {
  CodexModel,
  CodexSettings,
  ReasoningEffortOption,
} from '../CodexTypes/CodexTypes.ts'

export interface ComposerSelection {
  readonly selectedEffort: string
  readonly selectedModel: string
}

export interface ComposerSettingsState extends ComposerSelection {
  readonly models: readonly CodexModel[]
  readonly settings: CodexSettings | undefined
}

const effortLabels: Readonly<Record<string, string>> = {
  high: 'High',
  low: 'Low',
  medium: 'Medium',
  minimal: 'Minimal',
  none: 'None',
  xhigh: 'Extra high',
}

const accessLabels: Readonly<Record<string, string>> = {
  'danger-full-access': 'Full access',
  'read-only': 'Read only',
  'workspace-write': 'Workspace write',
}

export const getEffortLabel = (effort: string): string => {
  if (!effort) {
    return ''
  }
  return (
    effortLabels[effort] || effort.charAt(0).toUpperCase() + effort.slice(1)
  )
}

export const getAccessLabel = (settings: CodexSettings | undefined): string => {
  if (!settings) {
    return ''
  }
  return (
    (settings.sandboxMode && accessLabels[settings.sandboxMode]) ||
    'Default access'
  )
}

const findModel = (
  models: readonly CodexModel[],
  id: string,
): CodexModel | undefined =>
  models.find((model) => model.id === id || model.model === id)

export const getCurrentModel = (
  state: Readonly<ComposerSettingsState>,
): CodexModel | undefined => {
  const configuredId = state.selectedModel || state.settings?.model || ''
  return (
    (configuredId && findModel(state.models, configuredId)) ||
    (configuredId ? undefined : state.models.find((model) => model.isDefault))
  )
}

export const getCurrentModelId = (
  state: Readonly<ComposerSettingsState>,
): string =>
  getCurrentModel(state)?.id ||
  state.selectedModel ||
  state.settings?.model ||
  ''

export const getCurrentEffort = (
  state: Readonly<ComposerSettingsState>,
): string =>
  state.selectedEffort ||
  state.settings?.reasoningEffort ||
  getCurrentModel(state)?.defaultReasoningEffort ||
  ''

export const getEffortOptions = (
  state: Readonly<ComposerSettingsState>,
): readonly ReasoningEffortOption[] =>
  getCurrentModel(state)?.supportedReasoningEfforts || []

export const getModelLabel = (
  state: Readonly<ComposerSettingsState>,
): string => {
  const model = getCurrentModel(state)
  const name =
    model?.displayName || state.selectedModel || state.settings?.model || ''
  return [name, getEffortLabel(getCurrentEffort(state))]
    .filter(Boolean)
    .join(' ')
}

export const selectModel = (
  state: Readonly<ComposerSettingsState>,
  modelId: string,
): ComposerSelection => {
  const model = findModel(state.models, modelId)
  const effort = state.selectedEffort
  const keepsEffort =
    !effort ||
    !model ||
    model.supportedReasoningEfforts.some(
      (option) => option.reasoningEffort === effort,
    )
  return {
    selectedEffort: keepsEffort ? effort : '',
    selectedModel: model?.id || modelId,
  }
}
