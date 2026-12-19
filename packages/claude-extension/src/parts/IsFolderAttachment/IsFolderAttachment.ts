/**
Whether an attachment is a folder. Folder attachments end with a slash, see
getAttachmentPath.
*/
export const isFolderAttachment = (path: string): boolean => path.endsWith('/')
