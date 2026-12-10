import { effort } from '../Effort/Effort.ts'

export const defaultMockModels: readonly unknown[] = [
  {
    defaultReasoningEffort: 'medium',
    description: 'Mock model for end-to-end tests',
    displayName: 'Mock Codex',
    hidden: false,
    id: 'mock-codex',
    isDefault: true,
    model: 'mock-codex',
    supportedReasoningEfforts: [
      effort('low', 'Fast responses'),
      effort('medium', 'Balanced reasoning'),
      effort('high', 'Deeper reasoning'),
    ],
  },
]

export const defaultMockConfig: Readonly<Record<string, unknown>> = {
  approval_policy: 'never',
  model: 'mock-codex',
  model_reasoning_effort: null,
  sandbox_mode: 'danger-full-access',
}
