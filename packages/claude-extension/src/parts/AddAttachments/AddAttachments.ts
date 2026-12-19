import { addAttachment } from '../AddAttachment/AddAttachment.ts'

/**
Adds each path that is not attached yet, see addAttachment.
*/
export const addAttachments = (attachments: readonly string[], paths: readonly string[]): readonly string[] => {
  let result = attachments
  for (const path of paths) {
    result = addAttachment(result, path)
  }
  return result
}
