// cspell:ignore xhigh
import { expect, test } from '@jest/globals'
import type { CodexModel } from '../src/parts/CodexTypes/CodexTypes.ts'
import { getEffortLabel } from '../src/parts/GetEffortLabel/GetEffortLabel.ts'
import { getModelLabel } from '../src/parts/GetModelLabel/GetModelLabel.ts'
import { selectModel } from '../src/parts/SelectModel/SelectModel.ts'

const createModel = (
  id: string,
  efforts: readonly string[],
  isDefault = false,
): CodexModel => ({
  defaultReasoningEffort: efforts[0] || '',
  description: '',
  displayName: `Model ${id}`,
  id,
  isDefault,
  model: id,
  supportedReasoningEfforts: efforts.map((reasoningEffort) => ({
    description: '',
    reasoningEffort,
  })),
})

const models = [
  createModel('a', ['medium', 'high'], true),
  createModel('b', ['low']),
]

test('labels reasoning efforts', () => {
  expect(getEffortLabel('xhigh')).toBe('Extra high')
  expect(getEffortLabel('custom')).toBe('Custom')
  expect(getEffortLabel('')).toBe('')
})

test('combines model and effort for the toolbar label', () => {
  const base = {
    models,
    selectedEffort: '',
    selectedModel: '',
    settings: undefined,
  }
  expect(getModelLabel(base)).toBe('Model a Medium')
  expect(getModelLabel({ ...base, selectedEffort: 'high' })).toBe(
    'Model a High',
  )
  expect(getModelLabel({ ...base, selectedModel: 'b' })).toBe('Model b Low')
  expect(
    getModelLabel({
      ...base,
      models: [],
      settings: {
        approvalPolicy: null,
        approvalsReviewer: null,
        model: 'custom-model',
        reasoningEffort: 'high',
        sandboxMode: null,
      },
    }),
  ).toBe('custom-model High')
})

test('drops an effort the newly selected model does not support', () => {
  const base = {
    models,
    selectedEffort: 'high',
    selectedModel: '',
    settings: undefined,
  }
  expect(selectModel(base, 'b')).toEqual({
    selectedEffort: '',
    selectedModel: 'b',
  })
  expect(selectModel(base, 'a')).toEqual({
    selectedEffort: 'high',
    selectedModel: 'a',
  })
})
