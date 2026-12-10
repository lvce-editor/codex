import { access, cp, mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path, { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { root } from './root.ts'

const codexExtensionId = 'builtin.codex'
const claudeExtensionId = 'builtin.claude'

// Each extension has its own e2e package; the static site lists all of them.
const testPackages = [
  path.join(root, 'packages', 'e2e'),
  path.join(root, 'packages', 'claude-e2e'),
]

const assertFileExists = async (file: string): Promise<void> => {
  try {
    await access(file)
  } catch {
    throw new Error(`Expected static build file to exist: ${file}`)
  }
}

const readJson = async <T>(file: string): Promise<T> => {
  const content = await readFile(file, 'utf8')
  return JSON.parse(content) as T
}

const assertExtensionEntry = (
  entries: readonly Record<string, unknown>[],
  file: string,
  extensionId: string,
): Record<string, unknown> => {
  const entry = entries.find((entry) => entry.id === extensionId)
  if (!entry) {
    throw new Error(`Expected ${file} to include ${extensionId}`)
  }
  return entry
}

const assertStaticExtension = async (
  commitHash: string,
  extensionId: string,
): Promise<void> => {
  const commitDir = path.join(root, 'dist', commitHash)
  const extensionDir = path.join(commitDir, 'extensions', extensionId)
  const extensionJsonPath = path.join(extensionDir, 'extension.json')
  const extensionsJsonPath = path.join(commitDir, 'config', 'extensions.json')
  const webExtensionsJsonPath = path.join(
    commitDir,
    'config',
    'webExtensions.json',
  )

  await assertFileExists(extensionJsonPath)

  const extensionJson =
    await readJson<Record<string, unknown>>(extensionJsonPath)
  if (typeof extensionJson.browser !== 'string' || !extensionJson.browser) {
    throw new Error(`Expected ${extensionJsonPath} to define a browser entry`)
  }
  await assertFileExists(path.join(extensionDir, extensionJson.browser))

  const extensionsJson =
    await readJson<readonly Record<string, unknown>[]>(extensionsJsonPath)
  const extensionEntry = assertExtensionEntry(
    extensionsJson,
    extensionsJsonPath,
    extensionId,
  )
  const expectedPathSuffix = `/${commitHash}/extensions/${extensionId}`
  if (
    typeof extensionEntry.path !== 'string' ||
    !extensionEntry.path.endsWith(expectedPathSuffix)
  ) {
    throw new Error(
      `Expected ${extensionsJsonPath} path for ${extensionId} to end with ${expectedPathSuffix}, got ${extensionEntry.path}`,
    )
  }

  const webExtensionsJson = await readJson<readonly Record<string, unknown>[]>(
    webExtensionsJsonPath,
  )
  assertExtensionEntry(webExtensionsJson, webExtensionsJsonPath, extensionId)
}

const assertStaticRuntime = async (commitHash: string): Promise<void> => {
  const commitDir = path.join(root, 'dist', commitHash)

  const workerPath = path.join(
    commitDir,
    'packages',
    'extension-management-worker',
    'dist',
    'extensionManagementWorkerMain.js',
  )
  const worker = await readFile(workerPath, 'utf8')
  const requiredRuntimeContext = [
    `return typeof assetDir !== 'string' || assetDir.length === 0;`,
    // Newer workers take extra parameters after platform.
    `const getRuntimeContext = async (assetDir, platform`,
    `isHttpLocation() && isStaticHttpAssetDir(resolvedAssetDir)`,
    `platform: Web`,
  ]
  if (requiredRuntimeContext.some((snippet) => !worker.includes(snippet))) {
    throw new Error(
      `Expected ${workerPath} to include static web runtime context resolution`,
    )
  }
}

const serverPackagePath = join(root, 'packages', 'server', 'package.json')
const serverRequire = createRequire(serverPackagePath)
const sharedProcessPath = serverRequire.resolve('@lvce-editor/shared-process')

const sharedProcessUrl = pathToFileURL(sharedProcessPath).toString()

const sharedProcess = await import(sharedProcessUrl)

const { exportStatic } = sharedProcess

const createCombinedTestPath = async (): Promise<string> => {
  const testPath = await mkdtemp(path.join(tmpdir(), 'codex-static-tests-'))
  const names = new Set<string>()
  for (const testPackage of testPackages) {
    const source = path.join(testPackage, 'src')
    for (const name of await readdir(source)) {
      if (names.has(name)) {
        throw new Error(`Duplicate e2e test file name: ${name}`)
      }
      names.add(name)
    }
    await cp(source, path.join(testPath, 'src'), { recursive: true })
  }
  return testPath
}

const getTestNames = async (testPackage: string): Promise<string[]> => {
  const files = await readdir(path.join(testPackage, 'src'))
  return files
    .filter((file) => file.endsWith('.ts') && !file.startsWith('_'))
    .map((file) => file.slice(0, -'.ts'.length))
}

const assertStaticTests = async (commitHash: string): Promise<void> => {
  const testsDir = path.join(root, 'dist', commitHash, 'tests')
  const overview = await readFile(path.join(testsDir, 'index.html'), 'utf8')
  for (const testPackage of testPackages) {
    for (const name of await getTestNames(testPackage)) {
      await assertFileExists(path.join(testsDir, `${name}.html`))
      if (!overview.includes(name)) {
        throw new Error(`Expected the static test overview to list ${name}`)
      }
    }
  }
}

await import('./build.ts')
await import('./build-claude.ts')

await cp(path.join(root, 'dist'), path.join(root, 'dist2'), {
  recursive: true,
  force: true,
})

const testPath = await createCombinedTestPath()

let commitHash: string
try {
  ;({ commitHash } = await exportStatic({
    extensionPath: 'packages/extension',
    extensionPaths: ['packages/claude-extension'],
    root,
    testPath,
  }))
} finally {
  await rm(testPath, { force: true, recursive: true })
}

await cp(
  path.join(root, 'dist2'),
  path.join(root, 'dist', commitHash, 'extensions', codexExtensionId),
  { recursive: true, force: true },
)
await cp(
  path.join(root, '.tmp', 'claude-dist'),
  path.join(root, 'dist', commitHash, 'extensions', claudeExtensionId),
  { recursive: true, force: true },
)

await assertStaticExtension(commitHash, codexExtensionId)
await assertStaticExtension(commitHash, claudeExtensionId)
await assertStaticRuntime(commitHash)
await assertStaticTests(commitHash)
