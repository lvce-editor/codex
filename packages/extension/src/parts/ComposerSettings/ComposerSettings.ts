// cspell:ignore xhigh

import type { CodexModel, CodexSettings } from '../CodexTypes/CodexTypes.ts'

export interface ComposerSelection {
  readonly selectedEffort: string
  readonly selectedModel: string
}

export interface ComposerSettingsState extends ComposerSelection {
  readonly models: readonly CodexModel[]
  readonly settings: CodexSettings | undefined
}

export const effortLabels: Readonly<Record<string, string>> = {
  high: 'High',
  low: 'Low',
  medium: 'Medium',
  minimal: 'Minimal',
  none: 'None',
  xhigh: 'Extra high',
}
