import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveTaskSelection } from '../src/utils/catalogTaskSelection.ts';

const activeTasks = [
  {
    id: 101,
    categoryId: 1,
    name: 'Test service A',
    description: null,
    active: true,
  },
  {
    id: 102,
    categoryId: 1,
    name: 'Test service B',
    description: null,
    active: true,
  },
];

test('preselects a valid requested task', () => {
  assert.deepEqual(
    resolveTaskSelection([], activeTasks, '101', true),
    [101]
  );
});

test('rejects an unavailable task ID', () => {
  assert.deepEqual(
    resolveTaskSelection([], activeTasks, '999', true),
    []
  );
});

test('rejects invalid task IDs', () => {
  for (const id of ['abc', '0', '-1', '1.5', '']) {
    assert.deepEqual(
      resolveTaskSelection([], activeTasks, id, true),
      []
    );
  }
});

test('supports general booking without a task ID', () => {
  assert.deepEqual(
    resolveTaskSelection([], activeTasks, undefined, true),
    []
  );
});

test('selects requested task over existing selection', () => {
  assert.deepEqual(
    resolveTaskSelection([102], activeTasks, '101', true),
    [101]
  );
});

test('enforces single-task selection for valid requested task', () => {
  assert.deepEqual(
    resolveTaskSelection([101, 102], activeTasks, '101', false),
    [101]
  );
});

test('selects requested task when previous selection is empty', () => {
  assert.deepEqual(
    resolveTaskSelection([], activeTasks, '101', false),
    [101]
  );
});

test('removes unavailable previous selections', () => {
  assert.deepEqual(
    resolveTaskSelection([101, 999], activeTasks, undefined, false),
    [101]
  );
});

test('handles an empty active task list', () => {
  assert.deepEqual(
    resolveTaskSelection([101], [], '101', true),
    []
  );
});

test('does not mutate previous selections', () => {
  const previous = [101, 999];

  resolveTaskSelection(previous, activeTasks, undefined, false);

  assert.deepEqual(previous, [101, 999]);
});