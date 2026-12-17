const otherCharacterRegex = /[^a-zA-Z\d]/g

/**
The folder in ~/.claude/projects where the Claude CLI saves the sessions of a
workspace folder: its path with every character other than a letter or digit
replaced by a dash, for example -home-user-project for /home/user/project.
*/
export const getProjectFolderName = (path: string): string =>
  path.replaceAll(otherCharacterRegex, '-')

/**
The CLI shortens folder names longer than this and appends a hash of the path.
*/
export const maximumProjectFolderNameLength = 200

/**
Whether a folder in ~/.claude/projects holds the sessions of a folder whose
project folder name is `name`, including a shortened name with a hash.
*/
export const isProjectFolder = (folder: string, name: string): boolean => {
  if (folder === name) {
    return true
  }
  return (
    name.length > maximumProjectFolderNameLength &&
    folder.startsWith(`${name.slice(0, maximumProjectFolderNameLength)}-`)
  )
}
