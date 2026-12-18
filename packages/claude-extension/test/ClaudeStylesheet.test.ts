import { expect, test } from '@jest/globals'
import { readFile } from 'node:fs/promises'

const entryRulePattern = /\.ClaudeEntry\s*\{[^}]*(overflow|transform)/

const getRuleBody = (css: string, selector: string): string => {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) {
    throw new Error(`Missing rule for ${selector}`)
  }
  const end = css.indexOf('}', start)
  return css.slice(start, end)
}

test('keeps each prompt sticky at the top of its turn with an opaque background', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const rule = getRuleBody(css, '.ClaudeUserMessage')

  expect(rule).toContain('position: sticky;')
  expect(rule).toContain('top: 0;')
  expect(rule).toContain('z-index: 1;')
  expect(rule).toContain('background: var(--InputBackground')
  expect(rule).toContain('max-height: 40vh;')
  // The message actions menu opens below the prompt, so only its text
  // scrolls.
  expect(rule).not.toContain('overflow')
  expect(getRuleBody(css, '.ClaudeUserMessageText')).toContain('overflow: auto;')
  expect(css).not.toMatch(entryRulePattern)
})

test('draws the wavy date separator lines in the theme color without images', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const separator = getRuleBody(css, '.ClaudeDateSeparator')
  const line = getRuleBody(css, '.ClaudeDateSeparatorLine')

  expect(separator).toContain('display: flex;')
  expect(separator).toContain('color: var(--DescriptionForeground')
  expect(line).toContain('background: currentColor;')
  expect(line).toContain('mask-image:')
  expect(line).toContain('radial-gradient(')
  expect(line).toContain('mask-repeat: repeat-x;')
  expect(line).not.toContain('url(')
})

test('floats the Mode menu over the prompt so that opening it does not grow the composer', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const composer = getRuleBody(css, '.ClaudeComposer')
  const menu = getRuleBody(css, '.ClaudePermissionMenu')

  expect(composer).toContain('position: relative;')
  // The composer must not clip the menu, which reaches above it.
  expect(composer).not.toContain('overflow')
  expect(menu).toContain('position: absolute;')
  expect(menu).toContain('right: 6px;')
  expect(menu).toContain('bottom: 38px;')
  expect(menu).toContain('max-width: calc(100% - 12px);')
  expect(menu).not.toContain('margin')
})

test('draws the Mode icons as masks in the current text color', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const icon = getRuleBody(css, '.ClaudePermissionIcon')

  expect(icon).toContain('background: currentColor;')
  expect(icon).toContain('mask-image: var(--ClaudePermissionIconImage);')
  for (const id of ['manual', 'acceptEdits', 'plan', 'auto']) {
    expect(getRuleBody(css, `.ClaudePermissionIcon-${id}`)).toContain('--ClaudePermissionIconImage: url("data:image/svg+xml,')
  }
})
