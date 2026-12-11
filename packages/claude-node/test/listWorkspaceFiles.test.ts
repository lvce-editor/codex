import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import {
  getGitListArgs,
  listWorkspaceFiles,
} from '../src/parts/ListWorkspaceFiles/ListWorkspaceFiles.ts'
import { execFileAsync } from '../src/parts/ListWorkspaceFiles/ListWorkspaceFiles.ts'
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
    assert.deepEqual(
      await listWorkspaceFiles(root, { listWithGit: failingGit }),
      ['README.md', 'src/parts/a b.ts'],
    )
    assert.deepEqual(
      await listWorkspaceFiles(pathToFileURL(root).href, {
        listWithGit: failingGit,
      }),
      ['README.md', 'src/parts/a b.ts'],
    )
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('prefers the sorted git file list', async () => {
  const root = await createWorkspace()
  try {
    const files = await listWorkspaceFiles(root, {
      listWithGit: async (cwd) => {
        assert.equal(cwd, root)
        return ['src/b.ts', 'README.md']
      },
    })
    assert.deepEqual(files, ['README.md', 'src/b.ts'])
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('lists files that .gitignore lists when claude.respectGitIgnore is off', async () => {
  const root = await createWorkspace()
  const calls: boolean[] = []
  const listWithGit = async (
    _cwd: string,
    respectGitIgnore: boolean,
  ): Promise<readonly string[]> => {
    calls.push(respectGitIgnore)
    return respectGitIgnore ? ['README.md'] : ['README.md', 'dist/main.js']
  }
  try {
    assert.deepEqual(await listWorkspaceFiles(root, { listWithGit }), [
      'README.md',
    ])
    assert.deepEqual(
      await listWorkspaceFiles(root, { listWithGit, respectGitIgnore: false }),
      ['dist/main.js', 'README.md'],
    )
    assert.deepEqual(calls, [true, false])
  } finally {
    await rm(root, { force: true, recursive: true })
  }
})

void test('asks git for ignored files only when .gitignore is not respected', () => {
  assert.deepEqual(getGitListArgs(true), [
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '-z',
  ])
  assert.deepEqual(getGitListArgs(false), [
    'ls-files',
    '--cached',
    '--others',
    '--exclude=.git',
    '--exclude=node_modules',
    '-z',
  ])
})

void test('lists ignored files with git when .gitignore is not respected', async () => {
  const root = await mkdtemp(join(tmpdir(), 'claude-list-ignored-'))
  try {
    await execFileAsync('git', ['init', '-q'], { cwd: root })
    await mkdir(join(root, 'dist'))
    await mkdir(join(root, 'node_modules', 'pkg'), { recursive: true })
    await writeFile(join(root, '.gitignore'), 'dist/\nnode_modules/\n')
    await writeFile(join(root, 'README.md'), '')
    await writeFile(join(root, 'dist', 'main.js'), '')
    await writeFile(join(root, 'node_modules', 'pkg', 'index.js'), '')
    assert.deepEqual(await listWorkspaceFiles(root), [
      '.gitignore',
      'README.md',
    ])
    assert.deepEqual(
      await listWorkspaceFiles(root, { respectGitIgnore: false }),
      ['.gitignore', 'dist/main.js', 'README.md'],
    )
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
