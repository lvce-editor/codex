// cspell:ignore menuitemradio

import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getAttachmentClassName } from '../GetAttachmentClassName/GetAttachmentClassName.ts'
import { getFileName } from '../GetFileName/GetFileName.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { renderAttachmentLabel } from '../RenderAttachmentLabel/RenderAttachmentLabel.ts'

export const renderComposerAttachments = (attachments: readonly string[]): TreeNode[] =>
  attachments.length > 0
    ? [
        div(
          'ClaudeAttachments ClaudeComposerAttachments',
          attachments.map((path, index) =>
            div(getAttachmentClassName(path), [
              renderAttachmentLabel(path),
              iconButton(`removeAttachment:${index}`, `Remove ${getFileName(path)}`, 'ClaudeAttachmentRemove'),
            ]),
          ),
        ),
      ]
    : []
