// cspell:ignore xhigh

import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { view } from '../src/parts/ClaudeView/ClaudeView.ts'
import { getEffortStepPitch, moveEffortDrag, startEffortDrag } from '../src/parts/EffortDrag/EffortDrag.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { renderEffortControl } from '../src/parts/RenderEffortControl/RenderEffortControl.ts'
import { renderSlashMenu } from '../src/parts/RenderSlashMenu/RenderSlashMenu.ts'

const flatten = (tree: TreeNode): readonly TreeNode[] => [tree, ...tree.children.flatMap(flatten)]

const isEffortStep = (tree: TreeNode): boolean => String(tree.node.className).split(' ').includes('ClaudeModelEffortStep')

// Steps of 14px with a gap of 2px, the first one at 2px.
const stepLeft = (index: number): number => 2 + index * 16

test('the distance between steps comes from the next step, or from the previous one for the last step', () => {
  expect(getEffortStepPitch(stepLeft(0), undefined, stepLeft(1))).toBe(16)
  expect(getEffortStepPitch(stepLeft(5), stepLeft(4), undefined)).toBe(16)
  expect(getEffortStepPitch(undefined, stepLeft(0), stepLeft(2))).toBe(0)
  expect(getEffortStepPitch(stepLeft(1), undefined, undefined)).toBe(0)
})

test('a drag starts only on a step of an effort slider', () => {
  expect(startEffortDrag('slashChoice:effort:medium', 100, stepLeft(2), stepLeft(1), stepLeft(3))).toStrictEqual({
    menu: 'slash',
    moved: false,
    pitch: 16,
    startIndex: 2,
    startX: 100,
  })
  expect(startEffortDrag('modelChoice:effort:default', 50, stepLeft(0), undefined, stepLeft(1))).toStrictEqual({
    menu: 'model',
    moved: false,
    pitch: 16,
    startIndex: 0,
    startX: 50,
  })
  expect(startEffortDrag('modelChoice:model:opus', 50, stepLeft(0), undefined, stepLeft(1))).toBeUndefined()
  expect(startEffortDrag('slashChoice:effort:unknown', 50, stepLeft(0), undefined, stepLeft(1))).toBeUndefined()
  expect(startEffortDrag('slash:clear', 50, stepLeft(0), undefined, stepLeft(1))).toBeUndefined()
  expect(startEffortDrag('slashChoice:effort:low', 'x', stepLeft(1), stepLeft(0), stepLeft(2))).toBeUndefined()
  // Without layout, such as in a hidden menu, there is nothing to drag along.
  expect(startEffortDrag('slashChoice:effort:low', 50, 0, 0, 0)).toBeUndefined()
})

test('the level follows the pointer one step for each step width and stops at both ends', () => {
  const drag = startEffortDrag('slashChoice:effort:low', 100, stepLeft(1), stepLeft(0), stepLeft(2))!
  expect(moveEffortDrag(drag, 100)).toStrictEqual({ drag, value: 'low' })
  // Less than half a step stays on the pressed step.
  expect(moveEffortDrag(drag, 107)).toStrictEqual({ drag, value: 'low' })
  expect(moveEffortDrag(drag, 109)?.value).toBe('medium')
  expect(moveEffortDrag(drag, 132)?.value).toBe('high')
  expect(moveEffortDrag(drag, 148)?.value).toBe('xhigh')
  expect(moveEffortDrag(drag, 164)?.value).toBe('max')
  expect(moveEffortDrag(drag, 500)?.value).toBe('max')
  expect(moveEffortDrag(drag, 84)?.value).toBe('')
  expect(moveEffortDrag(drag, -500)?.value).toBe('')
  expect(moveEffortDrag(drag, undefined)).toBeUndefined()
})

test('a drag that left the pressed step stays moved when it comes back', () => {
  const drag = startEffortDrag('slashChoice:effort:low', 100, stepLeft(1), stepLeft(0), stepLeft(2))!
  const away = moveEffortDrag(drag, 132)!
  expect(away.drag.moved).toBe(true)
  const back = moveEffortDrag(away.drag, 100)!
  expect(back).toStrictEqual({ drag: away.drag, value: 'low' })
  expect(back.drag.moved).toBe(true)
})

test('every step of the / menu effort slider starts a drag on pointer down', () => {
  const state: ClaudeViewState = { ...createInitialState(), prompt: '/' }
  const steps = renderSlashMenu(state).flatMap(flatten).filter(isEffortStep)
  expect(steps).toHaveLength(6)
  for (const step of steps) {
    expect(step.node.onPointerDown).toBe('handleEffortPointerDown')
    expect(step.node.onClick).toBe('handleClick')
  }
})

test('every step of the Model menu effort slider starts a drag on pointer down', () => {
  const items = [
    { checked: true, description: '', group: 'effort' as const, label: 'Default', value: '' },
    { checked: false, description: '', group: 'effort' as const, label: 'Low', value: 'low' },
  ]
  const steps = flatten(renderEffortControl(items, -1)).filter(isEffortStep)
  expect(steps.map((step) => step.node.onPointerDown)).toStrictEqual(['handleEffortPointerDown', 'handleEffortPointerDown'])
})

test('the view tracks the pointer after a press on an effort step until it is released', () => {
  const listeners = view.eventListeners ?? []
  const down = listeners.find((listener) => listener.name === 'handleEffortPointerDown')
  expect(down).toStrictEqual(
    expect.objectContaining({
      params: [
        'handleEffortPointerDown',
        'event.target.name',
        'event.clientX',
        'event.target.offsetLeft',
        'event.target.previousElementSibling.offsetLeft',
        'event.target.nextElementSibling.offsetLeft',
      ],
      trackPointerEvents: ['handleEffortPointerMove', 'handleEffortPointerUp'],
    }),
  )
  expect(listeners.find((listener) => listener.name === 'handleEffortPointerMove')?.params).toStrictEqual([
    'handleEffortPointerMove',
    'event.clientX',
  ])
  expect(listeners.find((listener) => listener.name === 'handleEffortPointerUp')?.params).toStrictEqual(['handleEffortPointerUp', 'event.clientX'])
})
