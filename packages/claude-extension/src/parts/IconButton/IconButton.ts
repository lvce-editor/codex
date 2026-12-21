// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const iconButton = (name: string, label: string, className: string, disabled = false): TreeNode =>
  element(VirtualDomElements.Button, className, [span('ClaudeVisuallyHidden', label)], {
    // Always set aria-disabled explicitly. The renderer does not remove aria-disabled
    // when the prop is dropped, so a button that became enabled kept aria-disabled="true".
    ariaDisabled: disabled,
    ariaLabel: label,
    name,
    onClick: 'handleClick',
    title: label,
    ...(disabled && { disabled: true }),
  })

/**
The tooltip of a composer button. Its text is in the data-tooltip attribute and
is drawn by the stylesheet, so the text of the button does not change. It is
shown while the button is focused or hovered, see isComposerTooltipShown.
*/
export const composerTooltip = (label: string, shown: boolean): TreeNode =>
  element(VirtualDomElements.Span, shown ? 'ClaudeComposerTooltip ClaudeComposerTooltipShown' : 'ClaudeComposerTooltip', [], {
    'data-tooltip': label,
    role: 'tooltip',
  })

/**
A button of the composer. Focus and blur are reported so that the tooltip
follows the focus and Escape can hide it.
*/
export const composerIconButton = (name: string, label: string, className: string, tooltipShown: boolean, disabled = false): TreeNode =>
  element(VirtualDomElements.Button, className, [span('ClaudeVisuallyHidden', label), composerTooltip(label, tooltipShown)], {
    // Always set aria-disabled explicitly, like iconButton: the renderer does not
    // remove it when the prop is dropped.
    ariaDisabled: disabled,
    ariaLabel: label,
    name,
    onBlur: 'handleBlur',
    onClick: 'handleClick',
    onFocus: 'handleFocus',
    ...(disabled && { disabled: true }),
  })
