import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { patchWaitingAssertions } from '../src/patchWaitingAssertions.js'

const original = `const checkSingleElementCondition = async () => {};
const checkMultiElementCondition = async () => {};
const checkConditionError = () => {};
`

const createDocument = (listeners = new Map()) => ({
  addEventListener(type, listener, capture) {
    assert.equal(capture, true)
    listeners.set(type, listener)
  },
  documentElement: {},
  removeEventListener(type, listener, capture) {
    assert.equal(capture, true)
    if (listeners.get(type) === listener) {
      listeners.delete(type)
    }
  },
})

const createHarness = () => {
  const state = {
    callback: undefined,
    disconnected: false,
    deadline: undefined,
    listeners: new Map(),
    timerCleared: false,
  }
  const wait = runInNewContext(`${patchWaitingAssertions(original)}\nwaitForTestCondition`, {
    clearTimeout: () => {
      state.timerCleared = true
    },
    document: createDocument(state.listeners),
    MutationObserver: class {
      constructor(callback) {
        state.callback = callback
      }
      observe() {}
      disconnect() {
        state.disconnected = true
      }
    },
    setTimeout: (callback) => {
      state.deadline = callback
      return 1
    },
  })
  return { state, wait }
}

test('waits for a matching DOM change and releases the observer and deadline', async () => {
  const { state, wait } = createHarness()
  let visible = false
  let settled = false
  const pending = wait(() => visible).then((result) => {
    settled = true
    return result
  })
  await Promise.resolve()
  assert.equal(settled, false)
  state.callback()
  await Promise.resolve()
  assert.equal(settled, false)
  visible = true
  state.callback()
  assert.equal((await pending).error, false)
  assert.equal(state.disconnected, true)
  assert.equal(state.timerCleared, true)
  assert.equal(state.listeners.size, 0)
})

for (const type of ['focusin', 'focusout']) {
  test(`rechecks the condition on ${type} without a DOM change`, async () => {
    const { state, wait } = createHarness()
    let focused = false
    let settled = false
    const pending = wait(() => focused).then((result) => {
      settled = true
      return result
    })
    await Promise.resolve()
    assert.equal(settled, false)
    focused = true
    state.listeners.get(type)()
    assert.equal((await pending).error, false)
    assert.equal(state.disconnected, true)
    assert.equal(state.timerCleared, true)
    assert.equal(state.listeners.size, 0)
  })
}

test('accepts a condition that already matches', async () => {
  const { state, wait } = createHarness()
  assert.equal((await wait(() => true)).error, false)
  assert.equal(state.disconnected, true)
  assert.equal(state.timerCleared, true)
})

test('fails when the condition still does not match at the deadline', async () => {
  const { state, wait } = createHarness()
  const pending = wait(() => false)
  state.deadline()
  assert.equal((await pending).error, true)
  assert.equal(state.disconnected, true)
  assert.equal(state.timerCleared, true)
  assert.equal(state.listeners.size, 0)
})

test('propagates predicate errors and releases pending resources', async () => {
  const { state, wait } = createHarness()
  await assert.rejects(
    wait(() => {
      throw new Error('invalid selector')
    }),
    /invalid selector/,
  )
  assert.equal(state.disconnected, true)
  assert.equal(state.timerCleared, true)
  assert.equal(state.listeners.size, 0)
})

test('applying the server patch twice leaves one implementation', () => {
  const patched = patchWaitingAssertions(original)
  assert.equal(patchWaitingAssertions(patched), patched)
})

test('replaces the implementation of an earlier version of the patch', () => {
  const earlier = `const before = 1;
const getTestConditionName = fnName => fnName;
const waitForTestCondition = check => Promise.resolve({ error: !check() });
const checkSingleElementCondition = async () => {};
const checkMultiElementCondition = async () => {};
const checkConditionError = () => {};
`
  const patched = patchWaitingAssertions(earlier)
  assert.equal(patched, patchWaitingAssertions(`const before = 1;\n${original}`))
  assert.equal(patched.split('const waitForTestCondition =').length, 2)
  assert.match(patched, /addEventListener\('focusin'/)
})

test('rejects an incompatible renderer bundle', () => {
  assert.throws(() => patchWaitingAssertions(''), /assertion functions not found/)
})

test('maps numeric condition types to renderer condition names', async () => {
  const renderer = `const conditionNames = { 2: 'toBeVisible', 3: 'toHaveCount' };
const getConditionName = condition => {
  return typeof condition === 'string' ? condition : conditionNames[condition];
};
const SingleElementConditions = { toBeVisible: element => element.visible };
const MultiElementConditions = {
  toHaveCount: (elements, { count }) => elements.length === count,
};
const getParsedSelector = locator => locator;
const querySelectorOne = () => ({ visible: true });
const querySelector = () => [1, 2];
${original}`
  const { checkMultiElementCondition, checkSingleElementCondition } = runInNewContext(
    `${patchWaitingAssertions(renderer)}\n({ checkMultiElementCondition, checkSingleElementCondition })`,
    {
      clearTimeout: () => {},
      document: createDocument(),
      MutationObserver: class {
        observe() {}
        disconnect() {}
      },
      setTimeout: () => 1,
    },
  )
  assert.equal((await checkSingleElementCondition('.Item', 2)).error, false)
  assert.equal((await checkSingleElementCondition('.Item', 'toBeVisible')).error, false)
  assert.equal((await checkMultiElementCondition('.Item', 3, { count: 2 })).error, false)
})
