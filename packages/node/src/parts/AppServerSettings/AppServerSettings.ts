import type {
  CodexModel,
  CodexSettings,
  RateLimits,
  RateLimitWindow,
  ReasoningEffortOption,
} from '../AppServerTypes/AppServerTypes.ts'

type UnknownRecord = Readonly<Record<string, unknown>>

const isRecord = (value: unknown): value is UnknownRecord =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const asString = (value: unknown): string =>
  typeof value === 'string' ? value : ''

const asNullableString = (value: unknown): string | null =>
  typeof value === 'string' && value ? value : null

const asNullableNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

const toWindow = (value: unknown): RateLimitWindow | null => {
  if (!isRecord(value)) {
    return null
  }
  const usedPercent = asNullableNumber(value.usedPercent)
  if (usedPercent === null) {
    return null
  }
  return {
    resetsAt: asNullableNumber(value.resetsAt),
    usedPercent,
    windowDurationMins: asNullableNumber(value.windowDurationMins),
  }
}

export const toRateLimits = (response: unknown): RateLimits => {
  const snapshot = isRecord(response) ? response.rateLimits : undefined
  if (!isRecord(snapshot)) {
    throw new TypeError('Codex app-server returned no rate limits')
  }
  return {
    limitName: asNullableString(snapshot.limitName),
    primary: toWindow(snapshot.primary),
    secondary: toWindow(snapshot.secondary),
  }
}

const toEffortOption = (value: unknown): ReasoningEffortOption | undefined => {
  if (!isRecord(value) || typeof value.reasoningEffort !== 'string') {
    return undefined
  }
  return {
    description: asString(value.description),
    reasoningEffort: value.reasoningEffort,
  }
}

const toModel = (value: unknown): CodexModel | undefined => {
  if (!isRecord(value) || typeof value.id !== 'string' || value.hidden) {
    return undefined
  }
  const efforts = Array.isArray(value.supportedReasoningEfforts)
    ? value.supportedReasoningEfforts
    : []
  return {
    defaultReasoningEffort: asString(value.defaultReasoningEffort),
    description: asString(value.description),
    displayName: asString(value.displayName) || value.id,
    id: value.id,
    isDefault: value.isDefault === true,
    model: asString(value.model) || value.id,
    supportedReasoningEfforts: efforts
      .map(toEffortOption)
      .filter((option): option is ReasoningEffortOption => Boolean(option)),
  }
}

export const toModels = (response: unknown): readonly CodexModel[] => {
  const data = isRecord(response) ? response.data : undefined
  if (!Array.isArray(data)) {
    return []
  }
  return data
    .map(toModel)
    .filter((model): model is CodexModel => Boolean(model))
}

const getApprovalPolicy = (value: unknown): string | null => {
  if (typeof value === 'string') {
    return value
  }
  return isRecord(value) ? 'granular' : null
}

export const toSettings = (response: unknown): CodexSettings => {
  const config = isRecord(response) ? response.config : undefined
  if (!isRecord(config)) {
    return {
      approvalPolicy: null,
      approvalsReviewer: null,
      model: null,
      reasoningEffort: null,
      sandboxMode: null,
    }
  }
  return {
    approvalPolicy: getApprovalPolicy(config.approval_policy),
    approvalsReviewer: asNullableString(config.approvals_reviewer),
    model: asNullableString(config.model),
    reasoningEffort: asNullableString(config.model_reasoning_effort),
    sandboxMode: asNullableString(config.sandbox_mode),
  }
}
