import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { getContextUsagePercentage } from '../GetContextUsagePercentage/GetContextUsagePercentage.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The context usage indicator of the composer, like the one of the Claude Code
VS Code extension. It is shown once more than `threshold` percent of the
context is used, see the claude.contextUsageThreshold setting.
*/
export const renderContextUsageIndicator = (entries: readonly ClaudeEntry[], threshold: number): TreeNode[] => {
  const usage = getContextUsagePercentage(entries)
  if (!usage || usage.percentage <= threshold) {
    return []
  }
  const used = Math.round(usage.percentage)
  const remaining = Math.round(100 - usage.percentage)
  return [
    element(VirtualDomElements.Span, 'ClaudeContextUsage', [textNode(`${used}%`)], {
      ariaLabel: `${used}% context used`,
      title: `${remaining}% of context remaining until auto-compact.`,
    }),
  ]
}
