import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'

/**
A part of the view that is not always shown, such as the pinned todo list
above the prompt. The view is diffed by position, so a part that appears or
disappears before the prompt would shift it, and the shifted prompt would be
replaced, losing its focus and caret. The slot is always there, so the nodes
after it keep their positions. It takes no space, see .ClaudeSlot in the
stylesheet.
*/
export const renderSlot = (nodes: readonly TreeNode[]): TreeNode => div('ClaudeSlot', nodes)
