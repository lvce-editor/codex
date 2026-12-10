import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toModels } from '../src/parts/ToModels/ToModels.ts'
import { toRateLimits } from '../src/parts/ToRateLimits/ToRateLimits.ts'
import { toSettings } from '../src/parts/ToSettings/ToSettings.ts'

void test('normalizes rate limit windows', () => {
  assert.deepEqual(
    toRateLimits({
      rateLimits: {
        limitName: 'codex',
        primary: { resetsAt: 10, usedPercent: 25.5, windowDurationMins: 300 },
        secondary: { usedPercent: 'invalid' },
      },
    }),
    {
      limitName: 'codex',
      primary: { resetsAt: 10, usedPercent: 25.5, windowDurationMins: 300 },
      secondary: null,
    },
  )
})

void test('rejects a missing rate limit snapshot', () => {
  assert.throws(() => toRateLimits({}), TypeError)
})

void test('skips hidden and invalid models', () => {
  const models = toModels({
    data: [
      { hidden: true, id: 'hidden' },
      {
        id: 'visible',
        supportedReasoningEfforts: [{ reasoningEffort: 'low' }, 1],
      },
      'invalid',
    ],
  })
  assert.deepEqual(models, [
    {
      defaultReasoningEffort: '',
      description: '',
      displayName: 'visible',
      id: 'visible',
      isDefault: false,
      model: 'visible',
      supportedReasoningEfforts: [{ description: '', reasoningEffort: 'low' }],
    },
  ])
})

void test('reads access and model settings from config', () => {
  assert.deepEqual(
    toSettings({
      config: {
        approval_policy: { granular: {} },
        model: 'gpt-test',
        model_reasoning_effort: 'high',
        sandbox_mode: 'workspace-write',
      },
    }),
    {
      approvalPolicy: 'granular',
      approvalsReviewer: null,
      model: 'gpt-test',
      reasoningEffort: 'high',
      sandboxMode: 'workspace-write',
    },
  )
  assert.deepEqual(toSettings(undefined), {
    approvalPolicy: null,
    approvalsReviewer: null,
    model: null,
    reasoningEffort: null,
    sandboxMode: null,
  })
})
