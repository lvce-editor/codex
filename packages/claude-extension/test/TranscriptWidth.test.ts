import { expect, test } from '@jest/globals'
import { getTranscriptWidthStyle } from '../src/parts/GetTranscriptWidthStyle/GetTranscriptWidthStyle.ts'
import { parseTranscriptWidth } from '../src/parts/ParseTranscriptWidth/ParseTranscriptWidth.ts'

test('reads the widths of the Claude Code VS Code extension by name', () => {
  expect(parseTranscriptWidth('narrow')).toBe('narrow')
  expect(parseTranscriptWidth('medium')).toBe('medium')
  expect(parseTranscriptWidth('wide')).toBe('wide')
  expect(parseTranscriptWidth(' full ')).toBe('full')
})

test('reads a positive number of pixels', () => {
  expect(parseTranscriptWidth(600)).toBe('600px')
  expect(parseTranscriptWidth(600.4)).toBe('600px')
  expect(parseTranscriptWidth('600')).toBe('600px')
  expect(parseTranscriptWidth(' 600px ')).toBe('600px')
  expect(parseTranscriptWidth('600.6px')).toBe('601px')
})

test('uses the default width for invalid values', () => {
  expect(parseTranscriptWidth(undefined)).toBe('wide')
  expect(parseTranscriptWidth('abc')).toBe('wide')
  expect(parseTranscriptWidth('')).toBe('wide')
  expect(parseTranscriptWidth('Wide')).toBe('wide')
  expect(parseTranscriptWidth('600em')).toBe('wide')
  expect(parseTranscriptWidth('-600')).toBe('wide')
  expect(parseTranscriptWidth(0)).toBe('wide')
  expect(parseTranscriptWidth(-1)).toBe('wide')
  expect(parseTranscriptWidth(0.4)).toBe('wide')
  expect(parseTranscriptWidth('px')).toBe('wide')
  expect(parseTranscriptWidth(NaN)).toBe('wide')
  expect(parseTranscriptWidth(Infinity)).toBe('wide')
  expect(parseTranscriptWidth(null)).toBe('wide')
  expect(parseTranscriptWidth(true)).toBe('wide')
  expect(parseTranscriptWidth([600])).toBe('wide')
})

test('caps the messages and the composer at the width', () => {
  expect(getTranscriptWidthStyle('narrow')).toBe('--ClaudeTranscriptWidth: 768px; --ClaudeComposerWidth: 768px')
  expect(getTranscriptWidthStyle('medium')).toBe('--ClaudeTranscriptWidth: 960px; --ClaudeComposerWidth: 960px')
  expect(getTranscriptWidthStyle('wide')).toBe('--ClaudeTranscriptWidth: 1280px; --ClaudeComposerWidth: 1280px')
  expect(getTranscriptWidthStyle('600px')).toBe('--ClaudeTranscriptWidth: 600px; --ClaudeComposerWidth: 600px')
})

test('full uses the whole view for the messages and up to 680 pixels for the composer', () => {
  expect(getTranscriptWidthStyle('full')).toBe('--ClaudeTranscriptWidth: 100cqw; --ClaudeComposerWidth: 680px')
})
