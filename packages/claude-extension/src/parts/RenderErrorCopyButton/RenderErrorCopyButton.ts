import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const copyErrorLabel = 'Copy error'

export const copyErrorPrefix = 'copyError:'

/**
The Copy button of an error row, like the Claude Code VS Code extension. It
copies the error text, see getEntryErrorCopyText.
*/
export const renderErrorCopyButton = (entryId: string): TreeNode =>
  element(VirtualDomElements.Button, 'ClaudeResponseAction ClaudeErrorCopyButton', [span('ClaudeVisuallyHidden', copyErrorLabel)], {
    ariaLabel: copyErrorLabel,
    name: `${copyErrorPrefix}${entryId}`,
    onClick: 'handleClick',
    title: copyErrorLabel,
  })
