import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getActiveCategoryTasks } from '../src/utils/catalogOrdering.ts';

const tasks = [
  { id: 101, categoryId: 1, active: true, displayOrder: 2 },
  { id: 102, categoryId: 1, active: true, displayOrder: 1 },
  { id: 103, categoryId: 1, active: false, displayOrder: 0 },
  { id: 104, categoryId: 2, active: true, displayOrder: 0 },
  { id: 105, categoryId: 1, active: true, displayOrder: 1 },
];

test('excludes inactive tasks', () => {
  const result = getActiveCategoryTasks(tasks, 1);

  assert.ok(result.every((task) => task.active));
});

test('excludes tasks belonging to another category', () => {
  const result = getActiveCategoryTasks(tasks, 1);

  assert.ok(result.every((task) => task.categoryId === 1));
});

test('sorts active tasks by display order and ID', () => {
  const result = getActiveCategoryTasks(tasks, 1);

  assert.deepEqual(
    result.map((task) => task.id),
    [102, 105, 101]
  );
});

test('returns tasks for the requested category', () => {
  const result = getActiveCategoryTasks(tasks, 2);

  assert.deepEqual(
    result.map((task) => task.id),
    [104]
  );
});

test('returns an empty array for an unknown category', () => {
  assert.deepEqual(getActiveCategoryTasks(tasks, 999), []);
});

test('handles an empty task list', () => {
  assert.deepEqual(getActiveCategoryTasks([], 1), []);
});

test('does not mutate the original task array', () => {
  const original = tasks.map((task) => ({ ...task }));

  getActiveCategoryTasks(tasks, 1);

  assert.deepEqual(tasks, original);
});