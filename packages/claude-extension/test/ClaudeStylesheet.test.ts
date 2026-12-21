// cspell:ignore ultracode

import { expect, test } from '@jest/globals'
import { readFile } from 'node:fs/promises'

const menuShadowPattern = /box-shadow:\s*0 2px 8px rgb\(0 0 0 \/ 0\.16\),\s*0 8px 24px rgb\(0 0 0 \/ 0\.36\);/

const itemOverridePattern = /(^|\s)(padding|font-size|border-radius|background|width):/

const menuOverridePattern = /(^|\s)(padding|border-radius|background|box-shadow|border):/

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
  expect(transcript).toContain('padding: 0 var(--ClaudeTranscriptInset);')
  expect(getRuleBody(css, '.ClaudeUserMessageRow')).toContain('top: 0;')
})

test('centers the messages and the composer within claude.transcriptWidth', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const root = getRuleBody(css, '.ClaudeRoot')

  // The insets keep at least 10px to the edges of a narrower view.
  expect(root).toContain('--ClaudeTranscriptWidth: 1280px;')
  expect(root).toContain('--ClaudeComposerWidth: 1280px;')
  expect(root).toContain('--ClaudeTranscriptInset: max(10px, calc((100cqw - var(--ClaudeTranscriptWidth)) / 2));')
  expect(root).toContain('--ClaudeComposerInset: max(10px, calc((100cqw - var(--ClaudeComposerWidth)) / 2));')
  expect(getRuleBody(css, '.ClaudeTranscript')).toContain('padding: 0 var(--ClaudeTranscriptInset);')
  expect(getRuleBody(css, '.ClaudeComposer')).toContain('margin: 0 var(--ClaudeComposerInset) 10px;')
  for (const selector of ['.ClaudePermission', '.ClaudePlan', '.ClaudeQuestion']) {
    expect(getRuleBody(css, selector)).toContain('margin: 0 var(--ClaudeComposerInset) 8px;')
  }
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

test('opens the menus in one layer above the composer so that opening them does not move the layout', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const composer = getRuleBody(css, '.ClaudeComposer')
  const popup = getRuleBody(css, '.ClaudeComposerPopup')

  expect(composer).toContain('position: relative;')
  // The composer must not clip the layer, which reaches above it.
  expect(composer).not.toContain('overflow')
  // The layer ends above the top border of the composer, with its width, and
  // is capped so that it stays below the header of a short view.
  expect(popup).toContain('position: absolute;')
  expect(popup).toContain('bottom: calc(100% + 5px);')
  expect(popup).toContain('left: -1px;')
  expect(popup).toContain('right: -1px;')
  expect(popup).toContain('max-height: min(420px, calc(100cqh - 100% - 57px));')
  // A long menu scrolls inside the layer.
  const menus = getRuleBody(css, '.ClaudeComposerPopup > *')
  expect(menus).toContain('min-height: 0;')
  expect(menus).toContain('overflow-y: auto;')
  // The menus themselves are in the flow of the layer, without margins that
  // would make them narrower than the composer.
  for (const selector of ['.ClaudeMenu', '.ClaudePermissionMenu', '.ClaudeModelMenu', '.ClaudeOutputStyleMenu']) {
    const menu = getRuleBody(css, selector)
    expect(menu).not.toContain('position:')
    expect(menu).not.toContain('margin')
    expect(menu).not.toContain('width')
    expect(menu).not.toContain('max-height')
  }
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
  // The box of the prompt scrolls it with the layer of its mention tokens.
  expect(getRuleBody(css, '.ClaudeInputBox')).toContain('max-height: 45cqh;')
  expect(getRuleBody(css, '.ClaudeInputBox')).toContain('overflow-y: auto;')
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

test('fades the top and bottom edges of the transcript only while more content is beyond them', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')

  // The transcript itself has no mask, so a short chat is not faded.
  expect(getRuleBody(css, '.ClaudeTranscript')).not.toContain('mask-image')
  expect(getRuleBody(css, '.ClaudeTranscriptMoreAbove')).toContain('linear-gradient(to bottom, transparent, #000 24px);')
  expect(getRuleBody(css, '.ClaudeTranscriptMoreBelow')).toContain('linear-gradient(to bottom, #000 calc(100% - 24px), transparent);')
  // With content on both edges, both fades apply.
  expect(getRuleBody(css, '.ClaudeTranscriptMoreAbove.ClaudeTranscriptMoreBelow')).toContain('#000 24px, #000 calc(100% - 24px), transparent);')
})

test('styles every popup alike, like the Claude Code VS Code extension', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const menu = getRuleBody(css, '.ClaudeMenu')
  const item = getRuleBody(css, '.ClaudeMenuItem')

  // 8px corners, a two-layer shadow and no inner padding.
  expect(menu).toContain('border-radius: 8px;')
  expect(menu).toMatch(menuShadowPattern)
  expect(menu).toContain('padding: 0;')
  // Rows with 4px corners, a 13px font and a padding of 4px 7px, 4px from the
  // edges of the popup.
  expect(item).toContain('border-radius: 4px;')
  expect(item).toContain('font-size: 13px;')
  expect(item).toContain('padding: 4px 7px;')
  expect(item).toContain('margin: 0 4px;')
  // The pointer tints a row with 8% of the foreground, without a focus ring.
  const hover = getRuleBody(css, '.ClaudeMenuItem:hover')
  expect(hover).toContain('background: color-mix(in srgb, var(--ClaudeForeground) 8%, transparent);')
  expect(hover).not.toContain('outline')
  // The selected row has the list active selection colors of the theme and a
  // focus ring.
  const selected = getRuleBody(css, '.ClaudeMenuItemSelected:hover')
  expect(selected).toContain('background: var(--ListActiveSelectionBackground')
  expect(selected).toContain('color: var(--ListActiveSelectionForeground')
  expect(selected).toContain('outline: 1px solid var(--FocusBorder')
  expect(selected).toContain('outline-offset: -1px;')
  // The menus do not override the shared style of their rows.
  for (const selector of [
    '.ClaudeSlashItem',
    '.ClaudeMentionItem',
    '.ClaudeAddMenuItem',
    '.ClaudePermissionItem',
    '.ClaudeModelItem',
    '.ClaudeModelUltracode',
    '.ClaudeOutputStyleItem',
    '.ClaudeMessageActionsItem',
    '.ClaudeHistoryItem',
    '.ClaudeResponseBookmarkItem',
  ]) {
    const rule = getRuleBody(css, selector)
    expect(rule).not.toMatch(itemOverridePattern)
  }
  for (const selector of [
    '.ClaudeResponseBookmarks',
    '.ClaudePermissionMenu',
    '.ClaudeModelMenu',
    '.ClaudeOutputStyleMenu',
    '.ClaudeMessageActionsMenu',
  ]) {
    const rule = getRuleBody(css, selector)
    expect(rule).not.toMatch(menuOverridePattern)
  }
})

test('draws a mention token under its text with the font and wrapping of the prompt', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const input = getRuleBody(css, '.ClaudeInput')
  const layer = getRuleBody(css, '.ClaudeInputMentions')

  for (const declaration of ['box-sizing: border-box;', 'font-size: 13px;', 'line-height: 1.5;', 'padding: 10px 12px 4px;']) {
    expect(input).toContain(declaration)
    expect(layer).toContain(declaration)
  }
  expect(layer).toContain('color: transparent;')
  expect(layer).toContain('white-space: pre-wrap;')
  expect(layer).toContain('pointer-events: none;')
  expect(layer).toContain('position: absolute;')
  expect(input).toContain('z-index: 1;')
  expect(getRuleBody(css, '.ClaudeMentionToken')).toContain(
    'background: var(--ChatSlashCommandBackground, rgb(from var(--TextLinkForeground, #3794ff) r g b / 30%));',
  )
})

test('fades popups in and rises them 10px over 150ms with one shared keyframe', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')

  // Every popup of the view has the ClaudeMenu class, see the shared popup style.
  expect(css).toContain('@keyframes ClaudePopupIn {')
  expect(getRuleBody(css, '.ClaudeMenu')).toContain('animation: ClaudePopupIn 150ms ease-out;')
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
  // The message actions menu also has the ClaudeMenu class: its own rule comes
  // later, so that the context menu animation wins.
  expect(css.indexOf('\n.ClaudeMessageActionsMenu {')).toBeGreaterThan(css.indexOf('\n.ClaudeMenu {'))
})

test('turns off the popup and context menu animations under prefers-reduced-motion', async () => {
  const stylesheetUrl = new URL('../media/claude.css', import.meta.url)
  const css = await readFile(stylesheetUrl, 'utf8')
  const start = css.indexOf('@media (prefers-reduced-motion: reduce) {\n  .ClaudeMenu,')
  expect(start).toBeGreaterThan(-1)
  const block = css.slice(start, css.indexOf('\n}', start))

  for (const selector of ['.ClaudeMenu', '.ClaudeMessageActionsMenu', '.ClaudePermissionScopeMenu']) {
    expect(block).toContain(`  ${selector}`)
  }
  expect(block).toContain('animation: none;')
})
