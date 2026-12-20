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

test('keeps each prompt row sticky at the top of its turn with an opaque background', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  // The row holds the message actions button left of the prompt box, so the
  // row is the sticky element, and its background covers that gutter.
  const row = getRuleBody(css, '.ClaudeUserMessageRow')

  expect(row).toContain('position: sticky;')
  expect(row).toContain('top: 0;')
  expect(row).toContain('z-index: 1;')
  expect(row).toContain('background: var(--EditorBackground')
  const rule = getRuleBody(css, '.ClaudeUserMessage')
  expect(rule).toContain('background: var(--InputBackground')
  expect(rule).toContain('max-height: 40vh;')
  // The message actions menu opens below the prompt, so only its text
  // scrolls.
  expect(rule).not.toContain('overflow')
  expect(rule).not.toContain('sticky')
  expect(getRuleBody(css, '.ClaudeUserMessageText')).toContain('overflow: auto;')
  expect(css).not.toMatch(entryRulePattern)
})

test('draws a prompt as a bubble on the right, sized to its text up to 85% of the transcript', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const bubble = getRuleBody(css, '.ClaudeUserMessage')

  // The row puts the bubble on the right, with the message actions button
  // left of it.
  expect(getRuleBody(css, '.ClaudeUserMessageRow')).toContain('justify-content: flex-end;')
  expect(bubble).toContain('width: fit-content;')
  expect(bubble).toContain('max-width: 85%;')
  expect(bubble).toContain('border-radius: 12px;')
  expect(bubble).toContain('padding: 7px 11px;')
  // The text and the toggle sit inside the bubble, so they do not add their own
  // horizontal padding. A long unbroken word wraps inside the bubble.
  expect(getRuleBody(css, '.ClaudeUserMessageToggle')).toContain('padding: 4px 0 0;')
  expect(getRuleBody(css, '.ClaudeUserMessageText')).toContain('overflow-wrap: anywhere;')
})

test('shows no earlier output above a pinned prompt', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const transcript = getRuleBody(css, '.ClaudeTranscript')

  // A sticky prompt with top: 0 sticks below the top padding of its scroll
  // container, where the output that scrolled past it would show. The space
  // above the first prompt is a margin outside of the scroll area instead.
  expect(transcript).toContain('overflow: auto;')
  expect(transcript).toContain('margin-top: 4px;')
  expect(transcript).toContain('padding: 0 10px;')
  expect(getRuleBody(css, '.ClaudeUserMessageRow')).toContain('top: 0;')
})

test('clamps a long prompt to three lines without a horizontal scrollbar', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const clamped = getRuleBody(css, '.ClaudeUserMessageClamped')

  expect(clamped).toContain('display: -webkit-box;')
  expect(clamped).toContain('-webkit-line-clamp: 3;')
  expect(clamped).toContain('overflow: hidden;')
  expect(clamped).toContain('overflow-wrap: anywhere;')
  expect(clamped).toContain('max-height: none;')
})

test('draws the wavy date separator lines in the theme color without images', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const separator = getRuleBody(css, '.ClaudeDateSeparator')
  const line = getRuleBody(css, '.ClaudeDateSeparatorLine')

  expect(separator).toContain('display: flex;')
  expect(separator).toContain('color: var(--ClaudeSecondaryForeground);')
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

test('colors the outline of the focused prompt by mode, like the Claude Code VS Code extension', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')

  // A high contrast border still wins over the color of the mode.
  expect(getRuleBody(css, '.ClaudeComposer:focus-within')).toContain(
    'border-color: var(--ContrastBorder, var(--ClaudeComposerFocusBorder, var(--ClaudeAccent, #c6613f)));',
  )
  expect(css).not.toContain('.ClaudeComposer-manual {')
  expect(getRuleBody(css, '.ClaudeComposer-acceptEdits')).toContain('--ClaudeComposerFocusBorder: var(--WorkbenchForeground')
  expect(getRuleBody(css, '.ClaudeComposer-plan')).toContain('--ClaudeComposerFocusBorder: var(--FocusBorder')
  expect(getRuleBody(css, '.ClaudeComposer-auto')).toContain('--ClaudeComposerFocusBorder: var(--ErrorForeground')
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

test('grows the prompt with its lines up to 45% of the view height', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const root = getRuleBody(css, '.ClaudeRoot')
  const input = getRuleBody(css, '.ClaudeInput')

  // The container query units of the prompt refer to the view.
  expect(root).toContain('container-type: size;')
  expect(input).toContain('field-sizing: content;')
  expect(input).toContain('max-height: 45cqh;')
  expect(input).toContain('min-height: 44px;')
  expect(input).toContain('resize: none;')
  // A long placeholder does not make the empty prompt higher.
  expect(getRuleBody(css, '.ClaudeInput::placeholder')).toContain('white-space: nowrap;')
})

test('takes a hierarchy of text colors from the theme instead of one grey', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const root = getRuleBody(css, '.ClaudeRoot')

  // Body text has the theme foreground, prompts, headings and code a stronger
  // variant and secondary text the theme foreground at 70% opacity.
  expect(root).toContain('--ClaudeForeground: var(--WorkbenchForeground, #cccccc);')
  expect(root).toContain('--ClaudeStrongForeground: var(--TabActiveForeground, #e9e9e9);')
  expect(root).toContain('--ClaudeSecondaryForeground: rgb(from var(--ClaudeForeground) r g b / 70%);')
  expect(root).toContain('color: var(--ClaudeForeground);')
  expect(getRuleBody(css, '.ClaudeUserMessage')).toContain('color: var(--ClaudeStrongForeground);')
  expect(getRuleBody(css, '.ClaudeMarkdownHeading')).toContain('color: var(--ClaudeStrongForeground);')
  expect(getRuleBody(css, '.ClaudeTitle')).toContain('color: var(--ClaudeStrongForeground);')
  // Text of a code block without a syntax color.
  expect(css).toContain('.ClaudeCodeBlock {\n  color: var(--EditorForeground, var(--ClaudeStrongForeground));')
  expect(getRuleBody(css, '.ClaudeInput')).toContain('color: var(--InputForeground, var(--ClaudeForeground));')
  // The secondary text color no longer falls back to a fixed grey.
  expect(css).not.toContain('var(--DescriptionForeground, #9d9d9d)')
})

test('fades popups in and rises them 10px over 150ms with one shared keyframe', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')

  expect(css).toContain('@keyframes ClaudePopupIn {')
  for (const selector of [
    '.ClaudeHistory',
    '.ClaudeModelMenu',
    '.ClaudeSlashMenu',
    '.ClaudeMentionMenu',
    '.ClaudePermissionMenu',
    '.ClaudeAddMenu',
  ]) {
    expect(getRuleBody(css, selector)).toContain('animation: ClaudePopupIn 150ms ease-out;')
  }
  const keyframe = css.slice(css.indexOf('@keyframes ClaudePopupIn {'), css.indexOf('@keyframes ClaudeContextMenuIn {'))
  expect(keyframe).toContain('opacity: 0;')
  expect(keyframe).toContain('transform: translateY(10px);')
})

test('scales context menus in from 95% over 100ms', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const keyframe = css.slice(css.indexOf('@keyframes ClaudeContextMenuIn {'))

  expect(keyframe).toContain('transform: scale(0.95);')
  for (const selector of ['.ClaudeMessageActionsMenu', '.ClaudePermissionScopeMenu']) {
    expect(getRuleBody(css, selector)).toContain('animation: ClaudeContextMenuIn 100ms ease-out;')
  }
})

test('turns off the popup and context menu animations under prefers-reduced-motion', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const start = css.indexOf('@media (prefers-reduced-motion: reduce) {\n  .ClaudeHistory,')
  expect(start).not.toBe(-1)
  const block = css.slice(start, css.indexOf('\n}', start))

  for (const selector of [
    '.ClaudeHistory',
    '.ClaudeModelMenu',
    '.ClaudeSlashMenu',
    '.ClaudeMentionMenu',
    '.ClaudePermissionMenu',
    '.ClaudeAddMenu',
    '.ClaudeMessageActionsMenu',
    '.ClaudePermissionScopeMenu',
  ]) {
    expect(block).toContain(`  ${selector}`)
  }
  expect(block).toContain('animation: none;')
})
