import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { codeNode } from '../CodeNode/CodeNode.ts'
import { element } from '../Element/Element.ts'
import { getEmphasisSpan } from '../GetEmphasisSpan/GetEmphasisSpan.ts'
import { getFenceLanguage } from '../GetFenceLanguage/GetFenceLanguage.ts'
import { getQuoteText } from '../GetQuoteText/GetQuoteText.ts'
import { getTaskMarker } from '../GetTaskMarker/GetTaskMarker.ts'
import { type CodeHighlighter, noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { isDigit } from '../IsDigit/IsDigit.ts'
import { isFence } from '../IsFence/IsFence.ts'
import { isSafeLinkUrl } from '../IsSafeLinkUrl/IsSafeLinkUrl.ts'
import { renderCodeBlock } from '../RenderCodeBlock/RenderCodeBlock.ts'
import { strongNode } from '../StrongNode/StrongNode.ts'
import { textNode } from '../TextNode/TextNode.ts'

// A small Markdown renderer for Claude's replies: paragraphs, headings, lists (with
// read-only task checkboxes), quote blocks, fenced code blocks, inline code, bold and
// italic text, strike-through, images (rendered as alt-text chips, never loaded),
// footnotes, and http(s) links (clicking one opens it externally). Anything else stays text.

export interface ListItem {
  readonly checked?: boolean
  readonly ordered: boolean
  readonly text: string
}

export interface Heading {
  readonly level: number
  readonly text: string
}

export const getHeading = (line: string): Heading | undefined => {
  let level = 0
  while (line[level] === '#') {
    level++
  }
  if (level === 0 || level > 6 || line[level] !== ' ') {
    return undefined
  }
  return { level, text: line.slice(level + 1).trim() }
}

const createListItem = (ordered: boolean, text: string): ListItem => {
  const task = getTaskMarker(text)
  if (task) {
    return { checked: task.checked, ordered, text: task.text }
  }
  return { ordered, text }
}

export const getListItem = (line: string): ListItem | undefined => {
  const trimmed = line.trimStart()
  if ('-*+'.includes(trimmed[0] || 'x') && trimmed[1] === ' ') {
    return createListItem(false, trimmed.slice(2))
  }
  let index = 0
  while (isDigit(trimmed[index])) {
    index++
  }
  const marker = trimmed[index]
  if (index > 0 && (marker === '.' || marker === ')') && trimmed[index + 1] === ' ') {
    return createListItem(true, trimmed.slice(index + 2))
  }
  return undefined
}

export interface InlineSpan {
  readonly end: number
  readonly inner: string
  readonly marker: string
}

// Finds the `**` that closes bold text, skipping complete `code` spans so a `**` inside code does not end it.
const findBoldClose = (text: string, start: number): number => {
  let index = start
  while (index < text.length) {
    if (text.startsWith('**', index)) {
      return index
    }
    const codeEnd = text[index] === '`' ? text.indexOf('`', index + 1) : -1
    index = (codeEnd === -1 ? index : codeEnd) + 1
  }
  return -1
}

// Returns the `code` or **bold** span starting at index, if any.
export const getInlineSpan = (text: string, index: number): InlineSpan | undefined => {
  const marker = text.startsWith('**', index) ? '**' : text[index]
  if (marker !== '`' && marker !== '**') {
    return undefined
  }
  const contentStart = index + marker.length
  const end = marker === '`' ? text.indexOf(marker, contentStart) : findBoldClose(text, contentStart)
  if (end === -1) {
    return undefined
  }
  const inner = text.slice(index + marker.length, end)
  if (!inner || inner.includes('\n')) {
    return undefined
  }
  return { end: end + marker.length, inner, marker }
}

export interface FootnoteDefinition {
  readonly id: string
  readonly text: string
}

const noFootnotes: readonly FootnoteDefinition[] = []

// Matches a `[^id]: text` definition line (one line per definition).
const footnoteDefinitionPattern = /^\[\^([^\]\s]+)\]:\s?(.*)$/
const whitespacePattern = /\s+/
const queryOrFragmentPattern = /[?#]/

export const getFootnoteDefinition = (line: string): FootnoteDefinition | undefined => {
  const match = footnoteDefinitionPattern.exec(line.trimStart())
  if (!match) {
    return undefined
  }
  return { id: match[1], text: match[2].trim() }
}

// Collects the definitions outside fenced code, in order. The first definition of an id wins.
export const getFootnoteDefinitions = (lines: readonly string[]): readonly FootnoteDefinition[] => {
  const definitions: FootnoteDefinition[] = []
  const ids = new Set<string>()
  let inCode = false
  for (const line of lines) {
    if (isFence(line)) {
      inCode = !inCode
      continue
    }
    if (inCode) {
      continue
    }
    const definition = getFootnoteDefinition(line)
    if (!definition || ids.has(definition.id)) {
      continue
    }
    ids.add(definition.id)
    definitions.push(definition)
  }
  return definitions
}

export interface ImageSpan {
  readonly alt: string
  readonly end: number
  readonly url: string
}

// Returns the `![alt](url)` span starting at index, if any.
export const getImageSpan = (text: string, index: number): ImageSpan | undefined => {
  if (!text.startsWith('![', index)) {
    return undefined
  }
  const altEnd = text.indexOf(']', index + 2)
  if (altEnd === -1 || text[altEnd + 1] !== '(') {
    return undefined
  }
  const urlEnd = text.indexOf(')', altEnd + 2)
  if (urlEnd === -1) {
    return undefined
  }
  const alt = text.slice(index + 2, altEnd)
  // An optional title after the URL (`![alt](url "title")`) is ignored.
  const url = text
    .slice(altEnd + 2, urlEnd)
    .trim()
    .split(whitespacePattern, 1)[0]
  if (!url || alt.includes('\n') || url.includes('\n')) {
    return undefined
  }
  return { alt, end: urlEnd + 1, url }
}

// The chip label: the alt text, or the file name from the URL when there is no alt text.
export const getImageLabel = (image: Readonly<ImageSpan>): string => {
  const alt = image.alt.trim()
  if (alt) {
    return alt
  }
  const path = image.url.split(queryOrFragmentPattern, 1)[0]
  const fileName = path.slice(path.lastIndexOf('/') + 1)
  return fileName || image.url
}

const renderImageChip = (image: Readonly<ImageSpan>): TreeNode =>
  element(VirtualDomElements.Span, 'ClaudeMarkdownImageChip', [textNode(getImageLabel(image))], { title: image.url })

// Returns the `[^id]` reference span starting at index when the footnote is defined.
const getFootnoteReference = (
  text: string,
  index: number,
  footnotes: readonly FootnoteDefinition[],
): { readonly end: number; readonly number: number } | undefined => {
  if (!text.startsWith('[^', index)) {
    return undefined
  }
  const idEnd = text.indexOf(']', index + 2)
  if (idEnd === -1) {
    return undefined
  }
  const id = text.slice(index + 2, idEnd)
  const number = footnotes.findIndex((definition) => definition.id === id) + 1
  if (number === 0) {
    return undefined
  }
  return { end: idEnd + 1, number }
}

export interface LinkSpan {
  readonly end: number
  readonly label: string
  readonly url: string
}

const alphanumericPattern = /[A-Za-z0-9]/
const linkTrailingPunctuation = '.,;:!?'

const countCharacter = (text: string, character: string): number => text.split(character).length - 1

// Returns the `[label](url)` span starting at index. Parentheses inside the URL
// must balance, so `[x](https://a.b/c_(d))` links to `https://a.b/c_(d)`.
export const getLinkSpan = (text: string, index: number): LinkSpan | undefined => {
  if (text[index] !== '[') {
    return undefined
  }
  const labelEnd = text.indexOf(']', index + 1)
  if (labelEnd === -1 || text[labelEnd + 1] !== '(') {
    return undefined
  }
  const label = text.slice(index + 1, labelEnd).trim()
  if (!label || label.includes('\n')) {
    return undefined
  }
  let depth = 1
  let urlEnd = -1
  for (let position = labelEnd + 2; position < text.length; position++) {
    const character = text[position]
    if (character === '\n') {
      return undefined
    }
    if (character === '(') {
      depth++
    } else if (character === ')') {
      depth--
      if (depth === 0) {
        urlEnd = position
        break
      }
    }
  }
  if (urlEnd === -1) {
    return undefined
  }
  // An optional title after the URL (`[x](url "title")`) is ignored.
  const url = text
    .slice(labelEnd + 2, urlEnd)
    .trim()
    .split(whitespacePattern, 1)[0]
  if (!url) {
    return undefined
  }
  return { end: urlEnd + 1, label, url }
}

// Returns the bare `http://` or `https://` URL starting at index. Sentence
// punctuation and a closing parenthesis that opens before the URL are not part of it.
// A URL right after `(` stays text: it is usually the target of a broken link or
// image, such as `![alt](https://x/y.png`.
export const getAutolinkSpan = (text: string, index: number): LinkSpan | undefined => {
  if (!text.startsWith('http://', index) && !text.startsWith('https://', index)) {
    return undefined
  }
  const previous = text[index - 1]
  if (index > 0 && (previous === '(' || alphanumericPattern.test(previous))) {
    return undefined
  }
  let end = index
  while (end < text.length && !whitespacePattern.test(text[end])) {
    end++
  }
  let url = text.slice(index, end)
  let last = url.at(-1)
  while (last !== undefined && (linkTrailingPunctuation.includes(last) || (last === ')' && countCharacter(url, ')') > countCharacter(url, '(')))) {
    url = url.slice(0, -1)
    last = url.at(-1)
  }
  if (!isSafeLinkUrl(url)) {
    return undefined
  }
  return { end: index + url.length, label: url, url }
}

// A safe link is clickable; any other scheme keeps only its label as text.
const renderLink = (link: Readonly<LinkSpan>): TreeNode => {
  if (!isSafeLinkUrl(link.url)) {
    return textNode(link.label)
  }
  return element(VirtualDomElements.Span, 'ClaudeMarkdownLink', [textNode(link.label)], {
    name: `link:${link.url}`,
    onClick: 'handleClick',
    title: link.url,
  })
}

interface InlineNode {
  readonly end: number
  readonly node: TreeNode
}

// Code and bold win first. Code stays literal; bold content is parsed, so inline code inside it renders.
const getInlineNode = (text: string, index: number, footnotes: readonly FootnoteDefinition[]): InlineNode | undefined => {
  const inlineSpan = getInlineSpan(text, index)
  if (inlineSpan) {
    const { end, inner, marker } = inlineSpan
    return { end, node: marker === '`' ? codeNode(inner) : strongNode(renderInline(inner, footnotes)) }
  }
  const emphasis = getEmphasisSpan(text, index)
  if (emphasis) {
    const type = emphasis.marker === '~~' ? VirtualDomElements.Del : VirtualDomElements.Em
    return { end: emphasis.end, node: element(type, '', renderInline(emphasis.inner, footnotes)) }
  }
  const image = getImageSpan(text, index)
  if (image) {
    return { end: image.end, node: renderImageChip(image) }
  }
  const reference = getFootnoteReference(text, index, footnotes)
  if (reference) {
    return { end: reference.end, node: element(VirtualDomElements.Span, 'ClaudeFootnoteRef', [textNode(String(reference.number))]) }
  }
  const link = getLinkSpan(text, index)
  if (link) {
    return { end: link.end, node: renderLink(link) }
  }
  const autolink = getAutolinkSpan(text, index)
  if (autolink) {
    return { end: autolink.end, node: renderLink(autolink) }
  }
  return undefined
}

export const renderInline = (text: string, footnotes: readonly FootnoteDefinition[] = noFootnotes): TreeNode[] => {
  const nodes: TreeNode[] = []
  let plain = ''
  let index = 0
  while (index < text.length) {
    const inlineNode = getInlineNode(text, index, footnotes)
    if (!inlineNode) {
      plain += text[index]
      index++
      continue
    }
    if (plain) {
      nodes.push(textNode(plain))
      plain = ''
    }
    nodes.push(inlineNode.node)
    index = inlineNode.end
  }
  if (plain) {
    nodes.push(textNode(plain))
  }
  return nodes
}

export const renderParagraph = (lines: readonly string[], footnotes: readonly FootnoteDefinition[] = noFootnotes): TreeNode => {
  const children = renderInline(lines.join('\n'), footnotes)
  return element(VirtualDomElements.P, 'ClaudeMarkdownParagraph', children)
}

export const renderHeading = (heading: Readonly<Heading>, footnotes: readonly FootnoteDefinition[] = noFootnotes): TreeNode => {
  const type = heading.level <= 2 ? VirtualDomElements.H3 : VirtualDomElements.H4
  const children = renderInline(heading.text, footnotes)
  return element(type, 'ClaudeMarkdownHeading', children)
}

// A read-only checkbox for a task list item. It is not an input, so it cannot be toggled.
const renderTaskCheckbox = (checked: boolean): TreeNode =>
  element(
    VirtualDomElements.Span,
    checked ? 'ClaudeMarkdownTaskCheckbox ClaudeMarkdownTaskCheckboxChecked' : 'ClaudeMarkdownTaskCheckbox',
    checked ? [textNode('✓')] : [],
    { ariaChecked: checked, role: 'checkbox' },
  )

export const renderListItem = (item: Readonly<ListItem>, footnotes: readonly FootnoteDefinition[] = noFootnotes): TreeNode => {
  const children = renderInline(item.text, footnotes)
  if (item.checked === undefined) {
    return element(VirtualDomElements.Li, '', children)
  }
  return element(VirtualDomElements.Li, 'ClaudeMarkdownTaskItem', [renderTaskCheckbox(item.checked), ...children])
}

export const renderList = (ordered: boolean, items: readonly ListItem[], footnotes: readonly FootnoteDefinition[] = noFootnotes): TreeNode => {
  const type = ordered ? VirtualDomElements.Ol : VirtualDomElements.Ul
  const children = items.map((item) => renderListItem(item, footnotes))
  return element(type, 'ClaudeMarkdownList', children)
}

export class MarkdownRenderer {
  private code: string[] | undefined
  private codeLanguage = ''
  private readonly footnoteDefinitions: readonly FootnoteDefinition[]
  private readonly highlighter: CodeHighlighter
  private listItems: ListItem[] = []
  private listOrdered = false
  private paragraphLines: string[] = []
  private quoteLines: string[] = []
  readonly nodes: TreeNode[] = []

  constructor(footnoteDefinitions: readonly FootnoteDefinition[] = [], highlighter: CodeHighlighter = noHighlighter) {
    this.footnoteDefinitions = footnoteDefinitions
    this.highlighter = highlighter
  }

  private addCodeLine(line: string): void {
    if (!this.code) {
      return
    }
    if (isFence(line)) {
      this.nodes.push(renderCodeBlock(this.code, this.codeLanguage, this.highlighter))
      this.code = undefined
      return
    }
    this.code.push(line)
  }

  private addListItem(item: Readonly<ListItem>): void {
    this.flushParagraph()
    if (this.listItems.length > 0 && this.listOrdered !== item.ordered) {
      this.flushList()
    }
    this.listOrdered = item.ordered
    this.listItems.push(item)
  }

  // A blockquote is rendered by a nested renderer, so `>>` nests and lists, code and bold work inside it.
  private flushQuote(): void {
    if (this.quoteLines.length === 0) {
      return
    }
    const renderer = new MarkdownRenderer(this.footnoteDefinitions, this.highlighter)
    for (const line of this.quoteLines) {
      renderer.addLine(line)
    }
    this.nodes.push(element(VirtualDomElements.BlockQuote, 'ClaudeMarkdownBlockquote', renderer.renderBlocks()))
    this.quoteLines = []
  }

  private flush(): void {
    this.flushParagraph()
    this.flushList()
  }

  private flushList(): void {
    if (this.listItems.length === 0) {
      return
    }
    this.nodes.push(renderList(this.listOrdered, this.listItems, this.footnoteDefinitions))
    this.listItems = []
  }

  private flushParagraph(): void {
    if (this.paragraphLines.length === 0) {
      return
    }
    this.nodes.push(renderParagraph(this.paragraphLines, this.footnoteDefinitions))
    this.paragraphLines = []
  }

  private renderFootnotes(): TreeNode {
    const items = this.footnoteDefinitions.map((definition) =>
      element(VirtualDomElements.Li, '', renderInline(definition.text, this.footnoteDefinitions)),
    )
    return element(VirtualDomElements.Section, 'ClaudeFootnotes', [
      element(VirtualDomElements.Span, 'ClaudeFootnotesTitle', [textNode('Footnotes')]),
      element(VirtualDomElements.Ol, 'ClaudeFootnotesList', items),
    ])
  }

  addLine(line: string): void {
    if (this.code) {
      this.addCodeLine(line)
      return
    }
    const quoteText = getQuoteText(line)
    if (quoteText !== undefined) {
      this.flushParagraph()
      this.flushList()
      this.quoteLines.push(quoteText)
      return
    }
    this.flushQuote()
    if (isFence(line)) {
      this.flush()
      this.code = []
      this.codeLanguage = getFenceLanguage(line)
      return
    }
    const footnote = getFootnoteDefinition(line)
    if (footnote && this.footnoteDefinitions.some((definition) => definition.id === footnote.id)) {
      // Definitions are rendered in the footnotes section by finish().
      return
    }
    const heading = getHeading(line)
    if (heading) {
      this.flush()
      this.nodes.push(renderHeading(heading, this.footnoteDefinitions))
      return
    }
    const item = getListItem(line)
    if (item) {
      this.addListItem(item)
      return
    }
    if (line.trim()) {
      this.flushList()
      this.paragraphLines.push(line)
      return
    }
    this.flush()
  }

  // The blocks of this renderer, without the footnotes section. Quote blocks use it for their content.
  renderBlocks(): readonly TreeNode[] {
    if (this.code) {
      // An unclosed fence while the reply is still streaming.
      this.nodes.push(renderCodeBlock(this.code, this.codeLanguage, this.highlighter))
      this.code = undefined
    }
    this.flushQuote()
    this.flush()
    return this.nodes
  }

  finish(): readonly TreeNode[] {
    this.renderBlocks()
    if (this.footnoteDefinitions.length > 0) {
      this.nodes.push(this.renderFootnotes())
    }
    return this.nodes
  }
}
