import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { listWorkspaceFiles } from '../src/parts/ListWorkspaceFiles/ListWorkspaceFiles.ts'
import { MockClaudeRunner } from '../src/parts/MockClaudeRunner/MockClaudeRunner.ts'

const createWorkspace = async (): Promise<string> => {
  const root = await mkdtemp(join(tmpdir(), 'claude-list-files-'))
  await mkdir(join(root, 'src', 'parts'), { recursive: true })
  await mkdir(join(root, 'node_modules', 'pkg'), { recursive: true })
  await mkdir(join(root, '.git'), { recursive: true })
  await writeFile(join(root, 'README.md'), '')
  await writeFile(join(root, 'src', 'parts', 'a b.ts'), '')
  await writeFile(join(root, 'node_modules', 'pkg', 'index.js'), '')
  await writeFile(join(root, '.git', 'HEAD'), '')
  return root
}

const failingGit = async (): Promise<readonly string[]> => {
  throw new Error('not a git repository')
}

void test('reads folders without git, skipping .git and node_modules', async () => {
  const root = await createWorkspace()
  try {
    assert.deepEqual(await listWorkspaceFiles(root, failingGit), [
      'README.md',
      'src/parts/a b.ts',
    ])
    assert.deepEqual(
      await listWorkspaceFiles(pathToFileURL(root).href, failingGit),
      ['README.md', 'src/parts/a b.ts'],
    )
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('prefers the sorted git file list', async () => {
  const root = await createWorkspace()
  try {
    const files = await listWorkspaceFiles(root, async (cwd) => {
      assert.equal(cwd, root)
      return ['src/b.ts', 'README.md']
    })
    assert.deepEqual(files, ['README.md', 'src/b.ts'])
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('returns no files without an existing workspace folder', async () => {
  const missing = join(tmpdir(), 'claude-missing-workspace-folder')
  assert.deepEqual(await listWorkspaceFiles(''), [])
  assert.deepEqual(await listWorkspaceFiles(missing), [])
})

void test('lists the files of the mock data', async () => {
  const empty = new MockClaudeRunner()
  const runner = new MockClaudeRunner({ files: ['a.ts'] })
  assert.deepEqual(await empty.listFiles(), [])
  assert.deepEqual(await runner.listFiles(), ['a.ts'])
})
