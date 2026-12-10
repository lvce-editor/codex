export const addAttachment = (
  attachments: readonly string[],
  path: string,
): readonly string[] =>
  !path || attachments.includes(path) ? attachments : [...attachments, path]
