import * as esbuild from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import { root } from './root.ts'

const extension = path.join(root, 'packages', 'extension')
const node = path.join(root, 'packages', 'node')
const entryPoint = path.join(extension, 'src', 'codexMain.ts')
const outdir = path.join(extension, 'dist')
const outfile = path.join(outdir, 'codexMain.js')

fs.rmSync(outdir, { recursive: true, force: true })
fs.mkdirSync(outdir, { recursive: true })

await esbuild.build({
  bundle: true,
  entryPoints: [entryPoint],
  external: ['electron', 'node:*'],
  format: 'esm',
  outfile,
  platform: 'browser',
  sourcemap: true,
  target: 'esnext',
})

await esbuild.build({
  bundle: true,
  entryPoints: [
    path.join(node, 'src', 'codexClient.ts'),
    path.join(node, 'src', 'codexProcess.ts'),
    path.join(node, 'src', 'mockCodex.ts'),
  ],
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  external: ['electron', 'node:*'],
  format: 'esm',
  outdir: path.join(extension, 'node', 'dist'),
  platform: 'node',
  sourcemap: true,
  target: 'node24',
})

const claudeExtension = path.join(root, 'packages', 'claude-extension')
const claudeNode = path.join(root, 'packages', 'claude-node')
const claudeOutdir = path.join(claudeExtension, 'dist')

fs.rmSync(claudeOutdir, { recursive: true, force: true })
fs.mkdirSync(claudeOutdir, { recursive: true })

await esbuild.build({
  bundle: true,
  entryPoints: [path.join(claudeExtension, 'src', 'claudeMain.ts')],
  external: ['electron', 'node:*'],
  format: 'esm',
  outfile: path.join(claudeOutdir, 'claudeMain.js'),
  platform: 'browser',
  sourcemap: true,
  target: 'esnext',
})

await esbuild.build({
  bundle: true,
  entryPoints: [
    path.join(claudeNode, 'src', 'claudeProcess.ts'),
    path.join(claudeNode, 'src', 'mockClaude.ts'),
  ],
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  external: ['electron', 'node:*'],
  format: 'esm',
  outdir: path.join(claudeExtension, 'node', 'dist'),
  platform: 'node',
  sourcemap: true,
  target: 'node24',
})
