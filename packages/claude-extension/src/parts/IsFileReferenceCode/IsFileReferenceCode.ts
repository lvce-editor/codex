import { parseFileReference } from '../ParseFileReference/ParseFileReference.ts'

// Characters of a path in inline code. Code such as foo(), a = b or a, b is not a path.
const pathRegex = /^(?:[a-z]:)?[\w.@+~/\\-]+$/i
const extensionRegex = /[^./\\]\.([a-z\d]+)$/i
const separatorRegex = /[/\\]/

// Extensions of a file name without a folder, such as math.js. A name such as
// console.log or process.env is code, so log and env are not in the list.
const fileExtensions: ReadonlySet<string> = new Set([
  'bash',
  'c',
  'cc',
  'cjs',
  'cpp',
  'cs',
  'css',
  'cts',
  'go',
  'h',
  'hpp',
  'htm',
  'html',
  'java',
  'js',
  'json',
  'jsonc',
  'jsx',
  'kt',
  'less',
  'lock',
  'md',
  'mdx',
  'mjs',
  'mts',
  'php',
  'py',
  'rb',
  'rs',
  'scss',
  'sh',
  'sql',
  'svelte',
  'svg',
  'swift',
  'toml',
  'ts',
  'tsx',
  'txt',
  'vue',
  'xml',
  'yaml',
  'yml',
  'zsh',
])

/**
Whether inline code in a reply is a file reference that opens the file, such
as `src/a.ts:12:5`, `math.js#L3` or `/home/a/src/a.ts`. A path with a folder
needs an extension or a line, such as `src/a.ts` or `src/Makefile:3`. A file
name without a folder needs a known extension, such as `math.js`, so that code
such as `console.log` stays code.
*/
export const isFileReferenceCode = (code: string): boolean => {
  const reference = parseFileReference(code)
  if (!reference || !pathRegex.test(reference.path)) {
    return false
  }
  const extension = extensionRegex.exec(reference.path)?.[1]
  if (separatorRegex.test(reference.path)) {
    return extension !== undefined || reference.line > 0
  }
  return extension !== undefined && fileExtensions.has(extension.toLowerCase())
}
