import { packageExtension } from '@lvce-editor/package-extension'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { type Plugin, rollup } from 'rollup'
import { build as esbuildBuild } from 'esbuild'
import esbuildPlugin from 'rollup-plugin-esbuild'
import { root } from './root.ts'

const extension = join(root, 'packages', 'claude-extension')
const node = join(root, 'packages', 'claude-node')
const outDir = join(root, '.tmp', 'claude-dist')
const require = createRequire(import.meta.url)
const commonjs = require('@rollup/plugin-commonjs') as () => Plugin

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

fs.copyFileSync(join(root, 'README.md'), join(outDir, 'README.md'))
fs.copyFileSync(
  join(extension, 'extension.json'),
  join(outDir, 'extension.json'),
)
fs.cpSync(join(extension, 'media'), join(outDir, 'media'), {
  recursive: true,
})

await esbuildBuild({
  bundle: true,
  entryPoints: [
    join(node, 'src', 'claudeProcess.ts'),
    join(node, 'src', 'mockClaude.ts'),
  ],
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  external: ['electron', 'node:*'],
  format: 'esm',
  outdir: join(outDir, 'node', 'dist'),
  platform: 'node',
  target: 'node24',
})

const bundle = await rollup({
  input: join(extension, 'src', 'claudeMain.ts'),
  external: ['electron', 'node:*'],
  plugins: [
    nodeResolve({
      browser: true,
    }),
    commonjs(),
    esbuildPlugin({
      target: 'esnext',
    }),
  ],
  treeshake: {
    moduleSideEffects: false,
  },
})

await bundle.write({
  file: join(outDir, 'dist', 'claudeMain.js'),
  format: 'esm',
})

await bundle.close()

await packageExtension({
  highestCompression: true,
  inDir: outDir,
  outFile: join(root, 'claude-extension.tar.br'),
})
