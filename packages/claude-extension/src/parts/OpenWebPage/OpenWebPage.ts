// Opens a web page in the external browser through the Open.openUrl command. Passing a
// web URL to openUri opens it as an editor resource instead, which shows "Failed to fetch".
export const openWebPage = async (url: string, runCommand: (command: string, url: string) => Promise<unknown>): Promise<void> => {
  await runCommand('Open.openUrl', url)
}
