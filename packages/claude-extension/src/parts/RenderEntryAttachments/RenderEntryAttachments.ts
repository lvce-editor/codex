// cspell:ignore menuitemradio

import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getAttachmentClassName } from '../GetAttachmentClassName/GetAttachmentClassName.ts'
import { renderAttachmentLabel } from '../RenderAttachmentLabel/RenderAttachmentLabel.ts'

export const renderEntryAttachments = (attachments: readonly string[]): TreeNode[] =>
  attachments.length > 0
    ? [
        div(
          'ClaudeAttachments ClaudeEntryAttachments',
          attachments.map((path) => div(getAttachmentClassName(path), [renderAttachmentLabel(path)])),
        ),
      ]
    : []
