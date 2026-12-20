// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const iconButton = (name: string, label: string, className: string, disabled = false): TreeNode =>
  element(VirtualDomElements.Button, className, [span('ClaudeVisuallyHidden', label)], {
    ariaLabel: label,
    name,
    onClick: 'handleClick',
    title: label,
    // Only disabled buttons get the attributes, so other icon buttons stay unchanged.
    ...(disabled && { ariaDisabled: true, disabled: true }),
  })

/**
A button of the composer. It shows its label as a tooltip on hover and on
keyboard focus, like the Claude Code VS Code extension, instead of the native
title tooltip. Focus and blur are reported so that Escape can hide the tooltip.
*/
export const composerIconButton = (name: string, label: string, className: string, disabled = false): TreeNode =>
  element(VirtualDomElements.Button, className, [span('ClaudeVisuallyHidden', label), composerTooltip(label)], {
    ariaLabel: label,
    name,
    onBlur: 'handleBlur',
    onClick: 'handleClick',
    onFocus: 'handleFocus',
    ...(disabled && { ariaDisabled: true, disabled: true }),
  })

export const composerTooltip = (label: string): TreeNode =>
  element(VirtualDomElements.Span, 'ClaudeComposerTooltip', [textNode(label)], { role: 'tooltip' })
