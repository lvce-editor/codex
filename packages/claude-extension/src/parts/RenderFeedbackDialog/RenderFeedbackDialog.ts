import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { FeedbackDialogState } from '../FeedbackDialog/FeedbackDialog.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import {
  canSendFeedback,
  feedbackCancelLabel,
  feedbackDialogFieldName,
  feedbackDialogTitle,
  feedbackNote,
  feedbackPlaceholder,
  feedbackSendLabel,
  feedbackTooLongMessage,
  isFeedbackTooLong,
} from '../FeedbackDialog/FeedbackDialog.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

const renderFeedbackHeader = (): TreeNode => {
  const title = element(VirtualDomElements.H2, 'ClaudeFeedbackTitle', [textNode(feedbackDialogTitle)])
  return div('ClaudeFeedbackHeader', [title, iconButton('closeFeedbackDialog', 'Close', 'ClaudeFeedbackClose')])
}

const renderFeedbackBody = (dialog: Readonly<FeedbackDialogState>): TreeNode => {
  const tooLong = isFeedbackTooLong(dialog.text)
  return div('ClaudeFeedbackBody', [
    element(VirtualDomElements.TextArea, 'ClaudeFeedbackInput', [], {
      ariaLabel: feedbackPlaceholder,
      name: feedbackDialogFieldName,
      onBlur: 'handleBlur',
      onFocus: 'handleFocus',
      onInput: 'handleInput',
      placeholder: feedbackPlaceholder,
      value: dialog.text,
    }),
    span(tooLong ? 'ClaudeFeedbackNote ClaudeFeedbackError' : 'ClaudeFeedbackNote', tooLong ? feedbackTooLongMessage : feedbackNote),
  ])
}

const renderFeedbackActions = (dialog: Readonly<FeedbackDialogState>): TreeNode => {
  const sendDisabled = !canSendFeedback(dialog.text)
  return div('ClaudeFeedbackActions', [
    element(VirtualDomElements.Button, 'ClaudeFeedbackCancel', [textNode(feedbackCancelLabel)], {
      name: 'closeFeedbackDialog',
      onClick: 'handleClick',
      type: 'button',
    }),
    element(VirtualDomElements.Button, 'ClaudeFeedbackSend', [textNode(feedbackSendLabel)], {
      name: 'sendFeedback',
      onClick: 'handleClick',
      type: 'button',
      // Like the icon buttons, only a disabled button gets the attributes.
      ...(sendDisabled && { ariaDisabled: true, disabled: true }),
    }),
  ])
}

/**
The Feedback dialog of the /feedback and /bug commands. The overlay element
always exists, hidden while the dialog is closed, so that the nodes after it
keep their positions in the view, like the Account & Usage panel.
*/
export const renderFeedbackDialog = (dialog: Readonly<FeedbackDialogState>): TreeNode => {
  if (!dialog.visible) {
    return div('ClaudeFeedbackOverlay ClaudeFeedbackOverlayHidden', [])
  }
  const panel = div('ClaudeFeedbackDialog', [renderFeedbackHeader(), renderFeedbackBody(dialog), renderFeedbackActions(dialog)], {
    ariaLabel: feedbackDialogTitle,
    ariaModal: true,
    role: 'dialog',
    tabIndex: 0,
  })
  return div('ClaudeFeedbackOverlay', [panel])
}
