export const getCommandNames = (
  name: string,
  platform: string,
): readonly string[] =>
  platform === 'win32' ? [name, `${name}.exe`, `${name}.cmd`] : [name]
