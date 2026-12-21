import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { isFocusableNode } from '../GetFocusableNames/GetFocusableNames.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The class names of a dialog of its own, next to the shared ClaudeDialog class
names, for its own layout and for the tests that find it.
*/
export interface DialogClassNames {
  readonly close: string
  readonly dialog: string
  readonly header: string
  readonly title: string
}

export interface DialogOptions {
  readonly classNames: Readonly<DialogClassNames>
  // The name of the close button, which the view handles like Escape.
  readonly closeName: string
  readonly title: string
}

export const dialogCloseLabel = 'Close'

// The focus selector of the open dialog, for a control with the given name.
export const getDialogControlSelector = (name: string): string => `.ClaudeDialog [name="${name}"]`

// The controls of a dialog report their focus, so that Tab knows where the
// focus is, see getNextFocusName.
const withFocusEvents = (tree: Readonly<TreeNode>): TreeNode => {
  const children = tree.children.map(withFocusEvents)
  const node = isFocusableNode(tree.node) ? { onBlur: 'handleBlur', onFocus: 'handleFocus', ...tree.node } : tree.node
  return { children, node }
}

/**
A closed dialog. Its overlay element always exists, hidden, so that the nodes
after it keep their positions in the view, which is diffed by position.
Opening the dialog then only adds nodes inside it.
*/
export const renderClosedDialog = (): TreeNode => div('ClaudeDialogOverlayHidden', [])

/**
A dialog over the chat, like the dialogs of the Claude Code VS Code extension:
a card with a title and a close button over the dimmed transcript. The view
closes it with Escape and the close button and then focuses the prompt, and
Tab and Shift+Tab keep the focus inside it.
*/
export const renderDialog = (options: Readonly<DialogOptions>, children: readonly TreeNode[]): TreeNode => {
  const { classNames, closeName, title } = options
  const header = div(`ClaudeDialogHeader ${classNames.header}`, [
    element(VirtualDomElements.H2, `ClaudeDialogTitle ${classNames.title}`, [textNode(title)]),
    iconButton(closeName, dialogCloseLabel, `ClaudeDialogClose ${classNames.close}`),
  ])
  const dialog = div(`ClaudeDialog ${classNames.dialog}`, [header, ...children], {
    ariaLabel: title,
    ariaModal: true,
    role: 'dialog',
    tabIndex: 0,
  })
  return div('ClaudeDialogOverlay', [withFocusEvents(dialog)])
}
