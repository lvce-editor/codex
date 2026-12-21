import { expect, test } from '@jest/globals'
import { initialFocusRequest, markFocusRequestReported, requestFocusFor } from '../src/parts/FocusRequest/FocusRequest.ts'

test('requestFocusFor flips the toggle for a request after the last report', () => {
  const request = requestFocusFor(initialFocusRequest, '.ClaudeInput')
  expect(request.toggle).toBe(!initialFocusRequest.toggle)
  expect(request.selector).toBe('.ClaudeInput')
})

test('requestFocusFor lets the latest request win before the view reports its context', () => {
  // Focus Prompt and then Go to Previous Prompt before the next render.
  const first = requestFocusFor(initialFocusRequest, '.ClaudeInput')
  const second = requestFocusFor(first, '#ClaudePrompt-2')
  // The toggle flips once, so the two requests do not cancel each other out.
  expect(second.toggle).toBe(first.toggle)
  expect(second.toggle).not.toBe(initialFocusRequest.toggle)
  expect(second.selector).toBe('#ClaudePrompt-2')
})

test('requestFocusFor flips the toggle again after the view reported it', () => {
  const first = markFocusRequestReported(requestFocusFor(initialFocusRequest, '#ClaudePrompt-2'))
  const second = requestFocusFor(first, '#ClaudePrompt-1')
  expect(second.toggle).toBe(!first.toggle)
  expect(second.selector).toBe('#ClaudePrompt-1')
})

test('markFocusRequestReported keeps a reported request', () => {
  expect(markFocusRequestReported(initialFocusRequest)).toBe(initialFocusRequest)
})
