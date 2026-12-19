import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getControlErrorResponse, getControlResponse } from '../src/parts/GetControlResponse/GetControlResponse.ts'
import { getMockControlResult, getPlanApprovedText, planApprovedText } from '../src/parts/GetMockControlResult/GetMockControlResult.ts'
import {
  assertPlanDecision,
  getPlanFeedbackMessage,
  getPlanResponse,
  getPlanResult,
  keepPlanningMessage,
} from '../src/parts/GetPlanResponse/GetPlanResponse.ts'
import { getQuestionResponse, questionCancelledMessage } from '../src/parts/GetQuestionResponse/GetQuestionResponse.ts'
import { getPermissionDeniedMessage, handleControlRequest, invalidQuestionsMessage } from '../src/parts/HandleControlRequest/HandleControlRequest.ts'
import { parseControlRequest } from '../src/parts/ParseControlRequest/ParseControlRequest.ts'
import { parsePlan } from '../src/parts/ParsePlan/ParsePlan.ts'
import { parseQuestions } from '../src/parts/ParseQuestions/ParseQuestions.ts'

// Trimmed from `claude -p --permission-prompt-tool stdio` 2.1.352.
const questionsInput = {
  questions: [
    {
      header: 'Color',
      multiSelect: false,
      options: [
        { description: 'Warm', label: 'Red' },
        { description: 'Calm', label: 'Green' },
      ],
      question: 'Which color?',
    },
    {
      header: 'Fruits',
      multiSelect: true,
      options: [{ label: 'Apple' }, { description: 'Yellow', label: 'Banana' }],
      question: 'Which fruits?',
    },
  ],
}

const askRequest = {
  request: {
    display_name: 'AskUserQuestion',
    input: questionsInput,
    requires_user_interaction: true,
    subtype: 'can_use_tool',
    tool_name: 'AskUserQuestion',
    tool_use_id: 'tool-1',
  },
  request_id: 'request-1',
  type: 'control_request',
}

void test('parses can_use_tool control requests', () => {
  assert.deepEqual(parseControlRequest(askRequest), {
    description: '',
    input: questionsInput,
    permissionSuggestions: [],
    requestId: 'request-1',
    subtype: 'can_use_tool',
    toolName: 'AskUserQuestion',
    toolUseId: 'tool-1',
  })
  assert.equal(parseControlRequest({ request: { subtype: 'can_use_tool' }, type: 'control_request' }), undefined)
  assert.equal(parseControlRequest({ message: {}, type: 'user' }), undefined)
  assert.equal(parseControlRequest('control_request'), undefined)
})

void test('parses the questions of the AskUserQuestion tool', () => {
  assert.deepEqual(parseQuestions(questionsInput), [
    {
      header: 'Color',
      multiSelect: false,
      options: [
        { description: 'Warm', label: 'Red' },
        { description: 'Calm', label: 'Green' },
      ],
      question: 'Which color?',
    },
    {
      header: 'Fruits',
      multiSelect: true,
      options: [
        { description: '', label: 'Apple' },
        { description: 'Yellow', label: 'Banana' },
      ],
      question: 'Which fruits?',
    },
  ])
  assert.deepEqual(parseQuestions({ questions: [] }), [])
  assert.deepEqual(parseQuestions({ questions: [{ options: [{ label: 'A' }], question: '' }] }), [])
  assert.deepEqual(parseQuestions({ questions: [{ options: [], question: 'Q?' }] }), [])
  assert.deepEqual(parseQuestions({ questions: [{ options: [{ description: 'no label' }], question: 'Q?' }] }), [])
  assert.deepEqual(parseQuestions(undefined), [])
})

void test('asks the user the questions of the AskUserQuestion tool', () => {
  const action = handleControlRequest(askRequest)
  assert.ok(action && action.kind === 'question')
  assert.equal(action.request.question.requestId, 'request-1')
  assert.equal(action.request.question.toolUseId, 'tool-1')
  assert.equal(action.request.question.questions.length, 2)
  assert.deepEqual(action.request.input, questionsInput)
})

void test('denies a can_use_tool request without a tool name like the CLI without a permission prompt', () => {
  const action = handleControlRequest({
    request: { input: { command: 'rm -rf /' }, subtype: 'can_use_tool', tool_use_id: 'tool-2' },
    request_id: 'request-2',
    type: 'control_request',
  })
  assert.deepEqual(action, {
    kind: 'respond',
    response: getControlResponse('request-2', { behavior: 'deny', message: getPermissionDeniedMessage('this tool') }),
  })
  assert.equal(getPermissionDeniedMessage('Bash'), "Claude requested permissions to use Bash, but you haven't granted it yet.")
})

void test('denies questions that cannot be shown', () => {
  const action = handleControlRequest({
    ...askRequest,
    request: { ...askRequest.request, input: { questions: 'Which color?' } },
  })
  assert.deepEqual(action, {
    kind: 'respond',
    response: getControlResponse('request-1', { behavior: 'deny', message: invalidQuestionsMessage }),
  })
})

void test('rejects unsupported control requests', () => {
  const action = handleControlRequest({ request: { subtype: 'elicitation' }, request_id: 'request-3', type: 'control_request' })
  assert.deepEqual(action, { kind: 'respond', response: getControlErrorResponse('request-3', 'Unsupported control request: elicitation') })
  assert.equal(handleControlRequest({ type: 'result' }), undefined)
})

void test('answers questions like the Claude Agent SDK', () => {
  const answered: unknown = JSON.parse(
    getQuestionResponse('request-1', questionsInput, { 'Which color?': 'Green', 'Which fruits?': 'Apple, Banana' }),
  )
  assert.deepEqual(answered, {
    response: {
      request_id: 'request-1',
      response: {
        behavior: 'allow',
        updatedInput: { ...questionsInput, answers: { 'Which color?': 'Green', 'Which fruits?': 'Apple, Banana' } },
      },
      subtype: 'success',
    },
    type: 'control_response',
  })
  const cancelled: unknown = JSON.parse(getQuestionResponse('request-1', questionsInput, null))
  assert.deepEqual(cancelled, {
    response: { request_id: 'request-1', response: { behavior: 'deny', message: questionCancelledMessage }, subtype: 'success' },
    type: 'control_response',
  })
})

void test('writes the tool result of the CLI after a control response', () => {
  const answered = getMockControlResult(
    askRequest,
    JSON.parse(getQuestionResponse('request-1', questionsInput, { 'Which color?': 'Green', 'Which fruits?': 'Apple, Banana' })),
    'session-1',
  )
  assert.deepEqual(answered, {
    message: {
      content: [
        {
          content:
            'Your questions have been answered: "Which color?"="Green", "Which fruits?"="Apple, Banana". You can now continue with these answers in mind.',
          tool_use_id: 'tool-1',
          type: 'tool_result',
        },
      ],
      role: 'user',
    },
    parent_tool_use_id: null,
    session_id: 'session-1',
    type: 'user',
  })
  const cancelled = getMockControlResult(askRequest, JSON.parse(getQuestionResponse('request-1', questionsInput, null)), 'session-1')
  assert.deepEqual(cancelled?.message, {
    content: [{ content: questionCancelledMessage, is_error: true, tool_use_id: 'tool-1', type: 'tool_result' }],
    role: 'user',
  })
  assert.equal(getMockControlResult({ request: { subtype: 'interrupt' }, request_id: 'r', type: 'control_request' }, {}, 's'), undefined)
})

const planInput = { plan: '## Plan\n\n- Add `multiply`', planFilePath: '/home/user/.claude/plans/multiply.md' }

const planRequest = {
  request: { input: planInput, subtype: 'can_use_tool', tool_name: 'ExitPlanMode', tool_use_id: 'tool-2' },
  request_id: 'request-2',
  type: 'control_request',
}

void test('asks the user to approve the plan of the ExitPlanMode tool', () => {
  assert.deepEqual(handleControlRequest(planRequest), {
    kind: 'plan',
    request: { input: planInput, plan: { ...planInput, requestId: 'request-2', toolUseId: 'tool-2' } },
  })
  assert.deepEqual(parsePlan({ plan: 42 }, 'request-3', 'tool-3'), { plan: '', planFilePath: '', requestId: 'request-3', toolUseId: 'tool-3' })
})

void test('approves a plan and switches the permission mode of the session', () => {
  assert.deepEqual(getPlanResult(planInput, { kind: 'accept', permissionMode: 'auto' }), {
    behavior: 'allow',
    updatedInput: planInput,
    updatedPermissions: [{ destination: 'session', mode: 'auto', type: 'setMode' }],
  })
  assert.deepEqual(JSON.parse(getPlanResponse('request-2', planInput, { kind: 'accept', permissionMode: 'default' })), {
    response: {
      request_id: 'request-2',
      response: {
        behavior: 'allow',
        updatedInput: planInput,
        updatedPermissions: [{ destination: 'session', mode: 'default', type: 'setMode' }],
      },
      subtype: 'success',
    },
    type: 'control_response',
  })
})

void test('denies a plan to keep planning or with feedback', () => {
  assert.deepEqual(getPlanResult(planInput, { kind: 'keepPlanning' }), { behavior: 'deny', message: keepPlanningMessage })
  assert.deepEqual(getPlanResult(planInput, { feedback: 'Use a new file.', kind: 'feedback' }), {
    behavior: 'deny',
    message: getPlanFeedbackMessage('Use a new file.'),
  })
  assert.ok(getPlanFeedbackMessage('Use a new file.').includes('Use a new file.'))
})

void test('validates plan decisions from the RPC boundary', () => {
  assert.deepEqual(assertPlanDecision({ kind: 'accept', permissionMode: 'acceptEdits' }), { kind: 'accept', permissionMode: 'acceptEdits' })
  assert.deepEqual(assertPlanDecision({ feedback: ' Shorter ', kind: 'feedback' }), { feedback: 'Shorter', kind: 'feedback' })
  assert.deepEqual(assertPlanDecision({ kind: 'keepPlanning' }), { kind: 'keepPlanning' })
  for (const decision of [{ kind: 'accept', permissionMode: 'plan' }, { kind: 'accept' }, { feedback: '', kind: 'feedback' }, 'accept', undefined]) {
    assert.throws(() => assertPlanDecision(decision), { message: 'Invalid plan decision.' })
  }
})

void test('writes the tool result of an approved or denied plan like the Claude CLI', () => {
  const approved = getMockControlResult(
    planRequest,
    JSON.parse(getPlanResponse('request-2', planInput, { kind: 'accept', permissionMode: 'auto' })),
    's',
  )
  assert.deepEqual(approved?.message, {
    content: [{ content: getPlanApprovedText(planInput.planFilePath), tool_use_id: 'tool-2', type: 'tool_result' }],
    role: 'user',
  })
  assert.equal(getPlanApprovedText(''), planApprovedText)
  const denied = getMockControlResult(planRequest, JSON.parse(getPlanResponse('request-2', planInput, { kind: 'keepPlanning' })), 's')
  assert.deepEqual(denied?.message, {
    content: [{ content: keepPlanningMessage, is_error: true, tool_use_id: 'tool-2', type: 'tool_result' }],
    role: 'user',
  })
})
