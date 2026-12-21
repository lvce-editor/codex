import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { FeedbackDialogState } from '../FeedbackDialog/FeedbackDialog.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import {
  canSendFeedback,
  feedbackCancelLabel,
  feedbackCancelName,
  feedbackDialogFieldName,
  feedbackDialogTitle,
  feedbackNote,
  feedbackPlaceholder,
  feedbackSendLabel,
  feedbackTooLongMessage,
  isFeedbackTooLong,
} from '../FeedbackDialog/FeedbackDialog.ts'
import { renderClosedDialog, renderDialog, type DialogOptions } from '../RenderDialog/RenderDialog.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

const feedbackDialogOptions: DialogOptions = {
  classNames: {
    close: 'ClaudeFeedbackClose',
    dialog: 'ClaudeFeedbackDialog',
    header: 'ClaudeFeedbackHeader',
    title: 'ClaudeFeedbackTitle',
  },
  closeName: 'closeFeedbackDialog',
  title: feedbackDialogTitle,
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
      name: feedbackCancelName,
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
The Feedback dialog of the /feedback and /bug commands, see RenderDialog.
*/
export const renderFeedbackDialog = (dialog: Readonly<FeedbackDialogState>): TreeNode => {
  if (!dialog.visible) {
    return renderClosedDialog()
  }
  return renderDialog(feedbackDialogOptions, [renderFeedbackBody(dialog), renderFeedbackActions(dialog)])
}
