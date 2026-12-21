import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodeHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { codeNode } from '../CodeNode/CodeNode.ts'
import { element } from '../Element/Element.ts'
import { footnoteClickPrefix, getFootnoteNoteId, getFootnoteReferenceId } from '../FootnoteIds/FootnoteIds.ts'
import { getEmphasisSpan } from '../GetEmphasisSpan/GetEmphasisSpan.ts'
import { getFenceLanguage } from '../GetFenceLanguage/GetFenceLanguage.ts'
import { getQuoteText } from '../GetQuoteText/GetQuoteText.ts'
import { getTaskMarker } from '../GetTaskMarker/GetTaskMarker.ts'
import { isDigit } from '../IsDigit/IsDigit.ts'
import { isFence } from '../IsFence/IsFence.ts'
import { isFileReferenceCode } from '../IsFileReferenceCode/IsFileReferenceCode.ts'
import { isHeadingUnderline } from '../IsHeadingUnderline/IsHeadingUnderline.ts'
import { isSafeLinkUrl } from '../IsSafeLinkUrl/IsSafeLinkUrl.ts'
import { isThematicBreak } from '../IsThematicBreak/IsThematicBreak.ts'
import { parseFileReference } from '../ParseFileReference/ParseFileReference.ts'
import { renderCodeBlock } from '../RenderCodeBlock/RenderCodeBlock.ts'
import { strongNode } from '../StrongNode/StrongNode.ts'
import { textNode } from '../TextNode/TextNode.ts'

// A small Markdown renderer for Claude's replies: paragraphs, headings, lists (with
// read-only task checkboxes), quote blocks, fenced code blocks, tables (GFM), inline code, bold and
// italic text, strike-through, images (rendered as alt-text chips, never loaded),
// footnotes, http(s) links (clicking one opens it externally) and file references in links and
// inline code, such as [math.js](math.js#L3) or `src/a.ts:12:5` (clicking one opens the file in
// the editor at its line). Anything else stays text.

export interface ListItem {
  readonly checked?: boolean
  // The number of leading spaces. A deeper item nests under the item above it.
  readonly indent: number
  // The index of its source line, set by MarkdownRenderer.
  readonly line?: number
  readonly ordered: boolean
  // The first number of an ordered item (1 for bullets). Only the first item of a list sets the start.
  readonly start: number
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

const createListItem = (indent: number, ordered: boolean, start: number, text: string): ListItem => {
  const task = getTaskMarker(text)
  if (task) {
    return { checked: task.checked, indent, ordered, start, text: task.text }
  }
  return { indent, ordered, start, text }
}

export const getListItem = (line: string): ListItem | undefined => {
  const trimmed = line.trimStart()
  const indent = line.length - trimmed.length
  if ('-*+'.includes(trimmed[0] || 'x') && trimmed[1] === ' ') {
    return createListItem(indent, false, 1, trimmed.slice(2))
  }
  let index = 0
  while (isDigit(trimmed[index])) {
    index++
  }
  const marker = trimmed[index]
  if (index > 0 && (marker === '.' || marker === ')') && trimmed[index + 1] === ' ') {
    return createListItem(indent, true, Number(trimmed.slice(0, index)), trimmed.slice(index + 2))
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

/**
The footnotes of one Markdown text. With an id prefix, a reference links to its
note and the note links back to its first reference: a click focuses the other
element, which scrolls it into view inside the transcript. Without an id
prefix, such as in a plan, a reference is a plain number.
*/
export interface Footnotes {
  // Records a rendered reference to footnote `number`, and returns whether it
  // is the first one. Only the first reference gets the id that the back-link
  // of its note focuses.
  readonly addReference: (number: number) => boolean
  readonly definitions: readonly FootnoteDefinition[]
  readonly hasReference: (number: number) => boolean
  readonly idPrefix: string
}

export const createFootnotes = (definitions: readonly FootnoteDefinition[], idPrefix = ''): Footnotes => {
  const referenced = new Set<number>()
  return {
    addReference(number: number): boolean {
      const first = !referenced.has(number)
      referenced.add(number)
      return first
    },
    definitions,
    hasReference: (number: number): boolean => referenced.has(number),
    idPrefix,
  }
}

// Without definitions, no reference is rendered, so nothing is recorded.
const noFootnotes: Footnotes = createFootnotes([])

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
const getFootnoteReference = (text: string, index: number, footnotes: Footnotes): { readonly end: number; readonly number: number } | undefined => {
  if (!text.startsWith('[^', index)) {
    return undefined
  }
  const idEnd = text.indexOf(']', index + 2)
  if (idEnd === -1) {
    return undefined
  }
  const id = text.slice(index + 2, idEnd)
  const number = footnotes.definitions.findIndex((definition) => definition.id === id) + 1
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

/**
The click name of a file reference, such as `fileLink:src/a.ts:12`. The click
parses the reference again, so the name holds the text of the reference.
*/
export const getFileLinkName = (reference: string): string => `fileLink:${reference}`

// A file reference in inline code, such as `src/a.ts:12:5`. It stays code and opens the file on click.
const renderInlineCode = (code: string): TreeNode => {
  if (!isFileReferenceCode(code)) {
    return codeNode(code)
  }
  return element(VirtualDomElements.Code, 'ClaudeInlineCode ClaudeMarkdownFileLink', [textNode(code)], {
    name: getFileLinkName(code),
    onClick: 'handleClick',
    title: code,
  })
}

// A safe web link opens externally and a link to a file, such as [math.js](math.js#L3), opens the
// file in the editor. Any other scheme keeps only its label as text.
const renderLink = (link: Readonly<LinkSpan>): TreeNode => {
  if (!isSafeLinkUrl(link.url)) {
    if (!parseFileReference(link.url)) {
      return textNode(link.label)
    }
    return element(VirtualDomElements.Span, 'ClaudeMarkdownLink ClaudeMarkdownFileLink', [textNode(link.label)], {
      name: getFileLinkName(link.url),
      onClick: 'handleClick',
      title: link.url,
    })
  }
  return element(VirtualDomElements.Span, 'ClaudeMarkdownLink', [textNode(link.label)], {
    name: `link:${link.url}`,
    onClick: 'handleClick',
    title: link.url,
  })
}

// A linked reference focuses its note. Only the first reference to a note has
// an id, so that the ids stay unique and the back-link goes to the first one.
const renderFootnoteReference = (number: number, footnotes: Footnotes): TreeNode => {
  const { idPrefix } = footnotes
  if (!idPrefix) {
    return element(VirtualDomElements.Span, 'ClaudeFootnoteRef', [textNode(String(number))])
  }
  const first = footnotes.addReference(number)
  return element(VirtualDomElements.Span, 'ClaudeFootnoteRef ClaudeFootnoteLink', [textNode(String(number))], {
    ...(first && { id: getFootnoteReferenceId(idPrefix, number), tabIndex: -1 }),
    name: `${footnoteClickPrefix}${getFootnoteNoteId(idPrefix, number)}`,
    onClick: 'handleClick',
    title: `Footnote ${number}`,
  })
}

// The back-link at the end of a note focuses the first reference to it.
const renderFootnoteBackLink = (idPrefix: string, number: number): TreeNode =>
  element(VirtualDomElements.Span, 'ClaudeFootnoteBackLink', [textNode('↩')], {
    ariaLabel: `Back to reference ${number}`,
    name: `${footnoteClickPrefix}${getFootnoteReferenceId(idPrefix, number)}`,
    onClick: 'handleClick',
    title: 'Back to reference',
  })

interface InlineNode {
  readonly end: number
  readonly node: TreeNode
}

// Code and bold win first. Code stays literal; bold content is parsed, so inline code inside it renders.
const getInlineNode = (text: string, index: number, footnotes: Footnotes): InlineNode | undefined => {
  const inlineSpan = getInlineSpan(text, index)
  if (inlineSpan) {
    const { end, inner, marker } = inlineSpan
    return { end, node: marker === '`' ? renderInlineCode(inner) : strongNode(renderInline(inner, footnotes)) }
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
    return { end: reference.end, node: renderFootnoteReference(reference.number, footnotes) }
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

export const renderInline = (text: string, footnotes: Footnotes = noFootnotes): TreeNode[] => {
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

export const renderParagraph = (lines: readonly string[], footnotes: Footnotes = noFootnotes): TreeNode => {
  const children = renderInline(lines.join('\n'), footnotes)
  return element(VirtualDomElements.P, 'ClaudeMarkdownParagraph', children)
}

// Levels 4 to 6 share the smallest heading size, which is still the size of body text.
const maxHeadingSizeLevel = 4

export const getHeadingClassName = (level: number): string => `ClaudeMarkdownHeading ClaudeMarkdownHeading${Math.min(level, maxHeadingSizeLevel)}`

export const renderHeading = (heading: Readonly<Heading>, footnotes: Footnotes = noFootnotes): TreeNode => {
  const type = heading.level <= 2 ? VirtualDomElements.H3 : VirtualDomElements.H4
  const children = renderInline(heading.text, footnotes)
  return element(type, getHeadingClassName(heading.level), children)
}

// A read-only checkbox for a task list item. It is not an input, so it cannot be toggled.
const renderTaskCheckbox = (checked: boolean): TreeNode =>
  element(
    VirtualDomElements.Span,
    checked ? 'ClaudeMarkdownTaskCheckbox ClaudeMarkdownTaskCheckboxChecked' : 'ClaudeMarkdownTaskCheckbox',
    checked ? [textNode('✓')] : [],
    { ariaChecked: checked, role: 'checkbox' },
  )

// `nested` holds the lists that are indented under this item.
export const renderListItem = (item: Readonly<ListItem>, footnotes: Footnotes = noFootnotes, nested: readonly TreeNode[] = []): TreeNode => {
  const children = [...renderInline(item.text, footnotes), ...nested]
  if (item.checked === undefined) {
    return element(VirtualDomElements.Li, '', children)
  }
  return element(VirtualDomElements.Li, 'ClaudeMarkdownTaskItem', [renderTaskCheckbox(item.checked), ...children])
}

/**
Marks a block that was rendered from the source lines firstLine to lastLine
(0-based, inclusive), for example to make the lines of a plan selectable. It
returns the node to render instead.
*/
export type MarkdownBlockMarker = (node: TreeNode, firstLine: number, lastLine: number) => TreeNode

interface RenderedList {
  readonly next: number
  readonly node: TreeNode
}

interface ListEntry {
  readonly item: ListItem
  readonly nested: readonly TreeNode[]
}

// Renders the list that starts at items[index]. It takes the following items at the same indent and
// the same type, and nests deeper items under the item above them. It stops at a shallower item, or at
// an item of the other type at the same indent, which starts the next list.
const renderListAt = (items: readonly ListItem[], index: number, footnotes: Footnotes, marker: MarkdownBlockMarker | undefined): RenderedList => {
  const first = items[index]
  const entries: ListEntry[] = []
  let position = index
  while (position < items.length) {
    const item = items[position]
    if (item.indent < first.indent) {
      break
    }
    if (item.indent > first.indent) {
      const child = renderListAt(items, position, footnotes, marker)
      const parent = entries.at(-1)
      if (parent) {
        entries[entries.length - 1] = { item: parent.item, nested: [...parent.nested, child.node] }
      }
      position = child.next
      continue
    }
    if (item.ordered !== first.ordered) {
      break
    }
    entries.push({ item, nested: [] })
    position++
  }
  const type = first.ordered ? VirtualDomElements.Ol : VirtualDomElements.Ul
  const properties = first.ordered && first.start !== 1 ? { start: first.start } : {}
  const children = entries.map((entry: Readonly<ListEntry>) => {
    const node = renderListItem(entry.item, footnotes, entry.nested)
    const { line } = entry.item
    return marker && line !== undefined ? marker(node, line, line) : node
  })
  return { next: position, node: element(type, 'ClaudeMarkdownList', children, properties) }
}

// Renders consecutive list items as one or more lists.
export const renderLists = (
  items: readonly ListItem[],
  footnotes: Footnotes = noFootnotes,
  marker: MarkdownBlockMarker | undefined = undefined,
): TreeNode[] => {
  const nodes: TreeNode[] = []
  let index = 0
  while (index < items.length) {
    const list = renderListAt(items, index, footnotes, marker)
    nodes.push(list.node)
    index = list.next
  }
  return nodes
}

export type TableAlignment = 'center' | 'left' | 'none' | 'right'

export interface Table {
  readonly alignments: readonly TableAlignment[]
  readonly header: readonly string[]
  readonly rows: readonly (readonly string[])[]
}

// Splits a table row into its cells. A leading and a trailing pipe are optional, and `\|` is a literal pipe.
export const splitTableRow = (line: string): string[] => {
  let text = line.trim()
  if (text.startsWith('|')) {
    text = text.slice(1)
  }
  const cells: string[] = []
  let cell = ''
  let endsWithPipe = false
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (character === '\\' && text[index + 1] === '|') {
      cell += '|'
      index++
      endsWithPipe = false
    } else if (character === '|') {
      cells.push(cell.trim())
      cell = ''
      endsWithPipe = true
    } else {
      cell += character
      endsWithPipe = false
    }
  }
  // A trailing pipe closes the last cell; it does not start an empty one.
  if (!endsWithPipe || cell.trim()) {
    cells.push(cell.trim())
  }
  return cells
}

// A line that can continue a table: it has a pipe and is not a quote, fence, heading or list item.
const isTableRowLine = (line: string): boolean =>
  line.includes('|') && getQuoteText(line) === undefined && !isFence(line) && !getHeading(line) && !getListItem(line)

const delimiterCellPattern = /^(:?)-+(:?)$/

const getTableAlignment = (left: string, right: string): TableAlignment => {
  if (left && right) {
    return 'center'
  }
  if (right) {
    return 'right'
  }
  return left ? 'left' : 'none'
}

// The alignments of a delimiter row such as `|:--|:-:|--:|`, or undefined when the line is not one.
// A delimiter row needs a pipe, so that a `---` line stays a thematic break.
export const getTableAlignments = (line: string): TableAlignment[] | undefined => {
  if (!line.includes('|')) {
    return undefined
  }
  const alignments: TableAlignment[] = []
  for (const cell of splitTableRow(line)) {
    const match = delimiterCellPattern.exec(cell)
    if (!match) {
      return undefined
    }
    alignments.push(getTableAlignment(match[1], match[2]))
  }
  return alignments.length > 0 ? alignments : undefined
}

const alignmentClassNames: Readonly<Record<TableAlignment, string>> = {
  center: 'ClaudeMarkdownTableAlignCenter',
  left: 'ClaudeMarkdownTableAlignLeft',
  none: '',
  right: 'ClaudeMarkdownTableAlignRight',
}

// Pads a row with empty cells, or drops its extra cells, so that it has one cell per column.
const fitTableRow = (cells: readonly string[], columns: number): string[] => Array.from({ length: columns }, (_, index) => cells[index] ?? '')

const renderTableRow = (cells: readonly string[], alignments: readonly TableAlignment[], isHeader: boolean, footnotes: Footnotes): TreeNode => {
  const cellClassName = isHeader ? 'ClaudeMarkdownTableHeaderCell' : 'ClaudeMarkdownTableCell'
  const type = isHeader ? VirtualDomElements.Th : VirtualDomElements.Td
  const children = fitTableRow(cells, alignments.length).map((text, index) => {
    const className = [cellClassName, alignmentClassNames[alignments[index]]].filter(Boolean).join(' ')
    return element(type, className, renderInline(text, footnotes))
  })
  return element(VirtualDomElements.Tr, '', children)
}

// The table scrolls horizontally inside its own wrapper, so a wide table does not widen the side bar.
export const renderTable = (table: Readonly<Table>, footnotes: Footnotes = noFootnotes): TreeNode => {
  const head = element(VirtualDomElements.THead, '', [renderTableRow(table.header, table.alignments, true, footnotes)])
  const body = element(
    VirtualDomElements.TBody,
    '',
    table.rows.map((cells) => renderTableRow(cells, table.alignments, false, footnotes)),
  )
  return element(VirtualDomElements.Div, 'ClaudeMarkdownTableWrapper', [element(VirtualDomElements.Table, 'ClaudeMarkdownTable', [head, body])])
}

export interface MarkdownCodeBlock {
  readonly language: string
  readonly lines: readonly string[]
}

/**
The copy button name of the code block with the given index in its Markdown
text. Undefined when the code blocks of the text have no copy buttons.
*/
export type CodeBlockCopyName = (codeIndex: number) => string

/**
The code blocks of a Markdown text, in the order the renderer creates them. It
is shared with the renderers of quotes, so their blocks are numbered too. `add`
records a block and returns its index.
*/
export interface MarkdownCodeBlockList {
  readonly add: (block: Readonly<MarkdownCodeBlock>) => number
  readonly copyName: CodeBlockCopyName | undefined
}

export class MarkdownRenderer {
  private code: string[] | undefined
  private codeLanguage = ''
  private readonly codeBlocks: MarkdownCodeBlockList
  private readonly footnotes: Footnotes
  private readonly highlighter: CodeHighlighter
  private listItems: ListItem[] = []
  private paragraphLines: string[] = []
  // The source line indexes of paragraphLines.
  private paragraphLineIndexes: number[] = []
  // The index of the current source line, and the first lines of the open blocks.
  private lineIndex = -1
  private codeStart = 0
  private quoteStart = 0
  private tableStart = 0
  private readonly marker: MarkdownBlockMarker | undefined
  private quoteLines: string[] = []
  private table: Table | undefined
  readonly nodes: TreeNode[] = []

  constructor(
    footnotes: Footnotes,
    highlighter: CodeHighlighter,
    codeBlocks: MarkdownCodeBlockList,
    marker: MarkdownBlockMarker | undefined = undefined,
  ) {
    this.footnotes = footnotes
    this.highlighter = highlighter
    this.codeBlocks = codeBlocks
    this.marker = marker
  }

  private pushBlock(node: TreeNode, firstLine: number, lastLine: number): void {
    this.nodes.push(this.marker ? this.marker(node, firstLine, lastLine) : node)
  }

  // Every code block is recorded before it is rendered, so that a copy button
  // and getMarkdownCodeBlocks number the blocks in the same way.
  private renderCode(lines: readonly string[], language: string): TreeNode {
    const index = this.codeBlocks.add({ language, lines })
    const copyName = this.codeBlocks.copyName?.(index)
    return renderCodeBlock(lines, language, this.highlighter, copyName)
  }

  private addCodeLine(line: string): void {
    if (!this.code) {
      return
    }
    if (isFence(line)) {
      this.pushBlock(this.renderCode(this.code, this.codeLanguage), this.codeStart, this.lineIndex)
      this.code = undefined
      return
    }
    this.code.push(line)
  }

  private addListItem(item: Readonly<ListItem>): void {
    this.flushParagraph()
    this.listItems.push({ ...item, line: this.lineIndex })
  }

  // A blockquote is rendered by a nested renderer, so `>>` nests and lists, code and bold work inside it.
  private flushQuote(): void {
    if (this.quoteLines.length === 0) {
      return
    }
    const renderer = new MarkdownRenderer(this.footnotes, this.highlighter, this.codeBlocks)
    for (const line of this.quoteLines) {
      renderer.addLine(line)
    }
    const quote = element(VirtualDomElements.BlockQuote, 'ClaudeMarkdownBlockquote', renderer.renderBlocks())
    this.pushBlock(quote, this.quoteStart, this.quoteStart + this.quoteLines.length - 1)
    this.quoteLines = []
  }

  private flush(): void {
    this.flushParagraph()
    this.flushList()
    this.flushTable()
  }

  private flushTable(): void {
    if (!this.table) {
      return
    }
    // The header and delimiter rows come before the body rows.
    this.pushBlock(renderTable(this.table, this.footnotes), this.tableStart, this.tableStart + this.table.rows.length + 1)
    this.table = undefined
  }

  // Starts a table when the delimiter row follows a pipe line of the same column count. That pipe line
  // was added to the paragraph, so it is taken back out of the paragraph here. Returns false otherwise.
  private startTable(alignments: readonly TableAlignment[]): boolean {
    const header = this.paragraphLines.at(-1)
    if (header === undefined || !isTableRowLine(header)) {
      return false
    }
    const cells = splitTableRow(header)
    if (cells.length !== alignments.length) {
      return false
    }
    this.paragraphLines.pop()
    this.tableStart = this.paragraphLineIndexes.pop() ?? this.lineIndex - 1
    this.flushParagraph()
    this.table = { alignments, header: cells, rows: [] }
    return true
  }

  private flushList(): void {
    if (this.listItems.length === 0) {
      return
    }
    this.nodes.push(...renderLists(this.listItems, this.footnotes, this.marker))
    this.listItems = []
  }

  private flushParagraph(): void {
    if (this.paragraphLines.length === 0) {
      return
    }
    const firstLine = this.paragraphLineIndexes[0] ?? this.lineIndex
    const lastLine = this.paragraphLineIndexes.at(-1) ?? this.lineIndex
    this.pushBlock(renderParagraph(this.paragraphLines, this.footnotes), firstLine, lastLine)
    this.paragraphLines = []
    this.paragraphLineIndexes = []
  }

  // The notes are rendered before their back-links, so that a reference inside
  // a later note also gives an earlier note its back-link.
  private renderFootnotes(): TreeNode {
    const { definitions, idPrefix } = this.footnotes
    const contents = definitions.map((definition) => renderInline(definition.text, this.footnotes))
    const items = contents.map((children: readonly TreeNode[], index) => {
      if (!idPrefix) {
        return element(VirtualDomElements.Li, '', children)
      }
      const number = index + 1
      const backLink = this.footnotes.hasReference(number) ? [renderFootnoteBackLink(idPrefix, number)] : []
      return element(VirtualDomElements.Li, '', [...children, ...backLink], { id: getFootnoteNoteId(idPrefix, number), tabIndex: -1 })
    })
    return element(VirtualDomElements.Section, 'ClaudeFootnotes', [
      element(VirtualDomElements.Span, 'ClaudeFootnotesTitle', [textNode('Footnotes')]),
      element(VirtualDomElements.Ol, 'ClaudeFootnotesList', items),
    ])
  }

  // A dash line under a paragraph is a level 2 heading of that paragraph, which spans the paragraph
  // and the dash line.
  private addHeadingUnderline(): void {
    const text = this.paragraphLines.map((paragraphLine) => paragraphLine.trim()).join(' ')
    const firstLine = this.paragraphLineIndexes[0] ?? this.lineIndex
    this.paragraphLines = []
    this.paragraphLineIndexes = []
    this.pushBlock(renderHeading({ level: 2, text }, this.footnotes), firstLine, this.lineIndex)
  }

  // A `#` heading, a heading underline, or any other thematic break as a rule. Returns false when the
  // line is none of them.
  private addHeadingOrRule(line: string): boolean {
    const heading = getHeading(line)
    if (heading) {
      this.flush()
      this.pushBlock(renderHeading(heading, this.footnotes), this.lineIndex, this.lineIndex)
      return true
    }
    if (this.paragraphLines.length > 0 && isHeadingUnderline(line)) {
      this.addHeadingUnderline()
      return true
    }
    if (!isThematicBreak(line)) {
      return false
    }
    this.flush()
    this.pushBlock(element(VirtualDomElements.Hr, 'ClaudeMarkdownRule', []), this.lineIndex, this.lineIndex)
    return true
  }

  addLine(line: string): void {
    this.lineIndex++
    if (this.code) {
      this.addCodeLine(line)
      return
    }
    if (this.table) {
      if (isTableRowLine(line)) {
        this.table = { ...this.table, rows: [...this.table.rows, splitTableRow(line)] }
        return
      }
      // A line that is not a row ends the table, and then it is handled like any other line.
      this.flushTable()
    }
    const quoteText = getQuoteText(line)
    if (quoteText !== undefined) {
      this.flushParagraph()
      this.flushList()
      if (this.quoteLines.length === 0) {
        this.quoteStart = this.lineIndex
      }
      this.quoteLines.push(quoteText)
      return
    }
    this.flushQuote()
    if (isFence(line)) {
      this.flush()
      this.code = []
      this.codeStart = this.lineIndex
      this.codeLanguage = getFenceLanguage(line)
      return
    }
    const footnote = getFootnoteDefinition(line)
    if (footnote && this.footnotes.definitions.some((definition) => definition.id === footnote.id)) {
      // Definitions are rendered in the footnotes section by finish().
      return
    }
    // Checked before list items, so that `* * *` and `- - -` are rules rather than empty list items.
    if (this.addHeadingOrRule(line)) {
      return
    }
    const item = getListItem(line)
    if (item) {
      this.addListItem(item)
      return
    }
    const alignments = getTableAlignments(line)
    if (alignments && this.startTable(alignments)) {
      return
    }
    if (line.trim()) {
      this.flushList()
      this.paragraphLines.push(line)
      this.paragraphLineIndexes.push(this.lineIndex)
      return
    }
    // A blank line ends the paragraph but not the list: the next item may continue it. Any other
    // block (paragraph, heading, fence, quote) closes the list when it starts.
    this.flushParagraph()
  }

  // The blocks of this renderer, without the footnotes section. Quote blocks use it for their content.
  renderBlocks(): readonly TreeNode[] {
    if (this.code) {
      // An unclosed fence while the reply is still streaming.
      this.pushBlock(this.renderCode(this.code, this.codeLanguage), this.codeStart, this.lineIndex)
      this.code = undefined
    }
    this.flushQuote()
    this.flush()
    return this.nodes
  }

  finish(): readonly TreeNode[] {
    this.renderBlocks()
    if (this.footnotes.definitions.length > 0) {
      this.nodes.push(this.renderFootnotes())
    }
    return this.nodes
  }
}
