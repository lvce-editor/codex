import assert from 'node:assert/strict'
import { test } from 'node:test'
import { maximumPlugins, parsePlugins } from '../src/parts/ParsePlugins/ParsePlugins.ts'

void test('parsePlugins reads the installed plugins of claude plugin list --json', () => {
  const text = JSON.stringify([
    {
      category: 'security',
      displayName: 'Privacy',
      enabled: true,
      hasUserConfig: true,
      id: 'cc-plugin-privacy@builtin',
      scope: 'user',
      summary: 'Blocks your email as a client ID',
      version: 'unknown',
    },
    { displayName: 'Old plugin', enabled: false, id: 'old@marketplace', scope: 'project', summary: '' },
  ])
  assert.deepEqual(parsePlugins(text), {
    error: '',
    plugins: [
      {
        displayName: 'Privacy',
        enabled: true,
        id: 'cc-plugin-privacy@builtin',
        scope: 'user',
        summary: 'Blocks your email as a client ID',
      },
      { displayName: 'Old plugin', enabled: false, id: 'old@marketplace', scope: 'project', summary: '' },
    ],
  })
})

void test('parsePlugins uses the id as the name when displayName is missing and skips entries without an id', () => {
  const result = parsePlugins(JSON.stringify([{ enabled: 'yes', id: 'bare@builtin' }, { displayName: 'No id' }, 'text', null]))
  assert.deepEqual(result, {
    error: '',
    plugins: [{ displayName: 'bare@builtin', enabled: false, id: 'bare@builtin', scope: '', summary: '' }],
  })
})

void test('parsePlugins returns an empty list for an empty array', () => {
  assert.deepEqual(parsePlugins('[]\n'), { error: '', plugins: [] })
})

void test('parsePlugins reports output that is not a plugin array', () => {
  const error = 'The Claude CLI did not list its plugins.'
  assert.deepEqual(parsePlugins(''), { error, plugins: [] })
  assert.deepEqual(parsePlugins('not json'), { error, plugins: [] })
  assert.deepEqual(parsePlugins('{"plugins": []}'), { error, plugins: [] })
})

void test('parsePlugins stops after maximumPlugins entries', () => {
  const items = Array.from({ length: maximumPlugins + 10 }, (_, index) => ({ id: `plugin-${index}@builtin` }))
  const result = parsePlugins(JSON.stringify(items))
  assert.equal(result.plugins.length, maximumPlugins)
  assert.equal(result.plugins[0].id, 'plugin-0@builtin')
})
