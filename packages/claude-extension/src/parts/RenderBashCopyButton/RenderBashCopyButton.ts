import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const copyCommandLabel = 'Copy command'

export const copyCommandPrefix = 'copyCommand:'

/**
The Copy command button of a Bash card, like the Claude Code VS Code extension.
It appears when the card is hovered or the button has the focus, and copies
the command of the tool call, see getBashCopyText.
*/
export const renderBashCopyButton = (toolId: string): TreeNode =>
  element(VirtualDomElements.Button, 'ClaudeResponseAction ClaudeBashCopyButton', [span('ClaudeVisuallyHidden', copyCommandLabel)], {
    ariaLabel: copyCommandLabel,
    name: `${copyCommandPrefix}${toolId}`,
    onClick: 'handleClick',
    title: copyCommandLabel,
  })
