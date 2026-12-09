import * as esbuild from 'esbuild'
import { spawn } from 'node:child_process'
import path from 'node:path'
import { root } from './root.ts'

const extension = path.join(root, 'packages', 'extension')
const entryPoint = path.join(extension, 'src', 'codexMain.ts')
const outfile = path.join(extension, 'dist', 'codexMain.js')

const claudeExtension = path.join(root, 'packages', 'claude-extension')
const claudeNode = path.join(root, 'packages', 'claude-node')
const claudeEntryPoint = path.join(claudeExtension, 'src', 'claudeMain.ts')
const claudeOutfile = path.join(claudeExtension, 'dist', 'claudeMain.js')
const claudeNodeOutdir = path.join(claudeExtension, 'node', 'dist')

const contexts = [
  await esbuild.context({
    bundle: true,
    entryPoints: [entryPoint],
    external: ['electron', 'node:*'],
    format: 'esm',
    outfile,
    platform: 'browser',
    sourcemap: true,
    target: 'esnext',
  }),
  await esbuild.context({
    bundle: true,
    entryPoints: [claudeEntryPoint],
    external: ['electron', 'node:*'],
    format: 'esm',
    outfile: claudeOutfile,
    platform: 'browser',
    sourcemap: true,
    target: 'esnext',
  }),
  await esbuild.context({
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
    outdir: claudeNodeOutdir,
    platform: 'node',
    sourcemap: true,
    target: 'node24',
  }),
]

for (const context of contexts) {
  await context.rebuild()
  await context.watch()
}

const server = spawn(
  process.execPath,
  [
    path.join(
      root,
      'node_modules',
      '@lvce-editor',
      'server',
      'bin',
      'server.js',
    ),
    '--only-extension=packages/extension',
    `--link=${claudeExtension}`,
    '--test-path=packages/e2e',
  ],
  {
    cwd: root,
    env: {
      ...process.env,
      PORT: process.env.PORT || '3000',
    },
    stdio: 'inherit',
  },
)

const stop = async () => {
  server.kill()
  await Promise.all(contexts.map((context) => context.dispose()))
}

process.on('SIGINT', async () => {
  await stop()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await stop()
  process.exit(0)
})

server.on('exit', async (code) => {
  await Promise.all(contexts.map((context) => context.dispose()))
  process.exit(code ?? 0)
})
