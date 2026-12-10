/**
The host of a remote workspace, for example "example.com" for
remote-ssh://user@example.com/home/user.
*/
export const getWorkspaceHost = (uri: string): string => {
  try {
    return new URL(uri).hostname
  } catch {
    return ''
  }
}
