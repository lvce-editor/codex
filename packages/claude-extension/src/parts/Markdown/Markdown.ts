import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { codeNode } from '../CodeNode/CodeNode.ts'
import { element } from '../Element/Element.ts'
import { getFenceLanguage } from '../GetFenceLanguage/GetFenceLanguage.ts'
import { isDigit } from '../IsDigit/IsDigit.ts'
import { isFence } from '../IsFence/IsFence.ts'
import { renderCodeBlock } from '../RenderCodeBlock/RenderCodeBlock.ts'
import { strongNode } from '../StrongNode/StrongNode.ts'
import { textNode } from '../TextNode/TextNode.ts'

// A small Markdown renderer for Claude's replies: paragraphs, headings, lists,
// fenced code blocks, inline code and bold text. Anything else stays text.

export interface ListItem {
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

export const getListItem = (line: string): ListItem | undefined => {
  const trimmed = line.trimStart()
  if ('-*+'.includes(trimmed[0] || 'x') && trimmed[1] === ' ') {
    return { ordered: false, text: trimmed.slice(2) }
  }
  let index = 0
  while (isDigit(trimmed[index])) {
    index++
  }
  const marker = trimmed[index]
  if (index > 0 && (marker === '.' || marker === ')') && trimmed[index + 1] === ' ') {
    return { ordered: true, text: trimmed.slice(index + 2) }
  }
  return undefined
}

export interface InlineSpan {
  readonly end: number
  readonly inner: string
  readonly marker: string
}

// Returns the `code` or **bold** span starting at index, if any.
export const getInlineSpan = (text: string, index: number): InlineSpan | undefined => {
  const marker = text.startsWith('**', index) ? '**' : text[index]
  if (marker !== '`' && marker !== '**') {
    return undefined
  }
  const end = text.indexOf(marker, index + marker.length)
  if (end === -1) {
    return undefined
  }
  const inner = text.slice(index + marker.length, end)
  if (!inner || inner.includes('\n')) {
    return undefined
  }
  return { end: end + marker.length, inner, marker }
}

export const renderInline = (text: string): TreeNode[] => {
  const nodes: TreeNode[] = []
  let plain = ''
  let index = 0
  while (index < text.length) {
    const inlineSpan = getInlineSpan(text, index)
    if (!inlineSpan) {
      plain += text[index]
      index++
      continue
    }
    if (plain) {
      nodes.push(textNode(plain))
      plain = ''
    }
    const { inner, marker } = inlineSpan
    nodes.push(marker === '`' ? codeNode(inner) : strongNode(inner))
    index = inlineSpan.end
  }
  if (plain) {
    nodes.push(textNode(plain))
  }
  return nodes
}

export const renderParagraph = (lines: readonly string[]): TreeNode => {
  const children = renderInline(lines.join('\n'))
  return element(VirtualDomElements.P, 'ClaudeMarkdownParagraph', children)
}

export const renderHeading = (heading: Readonly<Heading>): TreeNode => {
  const type = heading.level <= 2 ? VirtualDomElements.H3 : VirtualDomElements.H4
  const children = renderInline(heading.text)
  return element(type, 'ClaudeMarkdownHeading', children)
}

export const renderListItem = (text: string): TreeNode => {
  const children = renderInline(text)
  return element(VirtualDomElements.Li, '', children)
}

export const renderList = (ordered: boolean, items: readonly string[]): TreeNode => {
  const type = ordered ? VirtualDomElements.Ol : VirtualDomElements.Ul
  const children = items.map(renderListItem)
  return element(type, 'ClaudeMarkdownList', children)
}

export class MarkdownRenderer {
  private code: string[] | undefined
  private codeLanguage = ''
  private listItems: string[] = []
  private listOrdered = false
  private paragraphLines: string[] = []
  readonly nodes: TreeNode[] = []

  private addCodeLine(line: string): void {
    if (!this.code) {
      return
    }
    if (isFence(line)) {
      this.nodes.push(renderCodeBlock(this.code, this.codeLanguage))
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
    this.listItems.push(item.text)
  }

  private flush(): void {
    this.flushParagraph()
    this.flushList()
  }

  private flushList(): void {
    if (this.listItems.length === 0) {
      return
    }
    this.nodes.push(renderList(this.listOrdered, this.listItems))
    this.listItems = []
  }

  private flushParagraph(): void {
    if (this.paragraphLines.length === 0) {
      return
    }
    this.nodes.push(renderParagraph(this.paragraphLines))
    this.paragraphLines = []
  }

  addLine(line: string): void {
    if (this.code) {
      this.addCodeLine(line)
      return
    }
    if (isFence(line)) {
      this.flush()
      this.code = []
      this.codeLanguage = getFenceLanguage(line)
      return
    }
    const heading = getHeading(line)
    if (heading) {
      this.flush()
      this.nodes.push(renderHeading(heading))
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

  finish(): readonly TreeNode[] {
    if (this.code) {
      // An unclosed fence while the reply is still streaming.
      this.nodes.push(renderCodeBlock(this.code, this.codeLanguage))
      this.code = undefined
    }
    this.flush()
    return this.nodes
  }
}
