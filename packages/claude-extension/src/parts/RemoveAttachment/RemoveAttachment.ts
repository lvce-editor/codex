export const removeAttachment = (
  attachments: readonly string[],
  index: number,
): readonly string[] => attachments.filter((_, i) => i !== index)
