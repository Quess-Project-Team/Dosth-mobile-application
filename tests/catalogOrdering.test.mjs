import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  sortCategories,
  sortCategoryTasks,
} from '../src/utils/catalogOrdering.ts';

describe('Dynamic Catalog Ordering', () => {
  it('keeps Instant Help first regardless of display order', () => {
    const categories = [
      { id: 1, name: 'Cleaning', displayOrder: 1 },
      { id: 2, name: 'Emergency Help', displayOrder: 99 },
      { id: 3, name: 'Handyman', displayOrder: 2 },
    ];

    assert.deepEqual(
      sortCategories(categories).map((item) => item.id),
      [2, 1, 3]
    );
  });

  it('sorts categories by display order', () => {
    const categories = [
      { id: 1, name: 'Cleaning', displayOrder: 3 },
      { id: 2, name: 'Handyman', displayOrder: 1 },
      { id: 3, name: 'Errands', displayOrder: 2 },
    ];

    assert.deepEqual(
      sortCategories(categories).map((item) => item.id),
      [2, 3, 1]
    );
  });

  it('sorts category tasks by display order', () => {
    const tasks = [
      { id: 1, displayOrder: 3 },
      { id: 2, displayOrder: 1 },
      { id: 3, displayOrder: 2 },
    ];

    assert.deepEqual(
      sortCategoryTasks(tasks).map((item) => item.id),
      [2, 3, 1]
    );
  });

  it('defaults missing and null display order to zero', () => {
    const tasks = [
      { id: 3, displayOrder: 5 },
      { id: 2, displayOrder: null },
      { id: 1 },
    ];

    assert.deepEqual(
      sortCategoryTasks(tasks).map((item) => item.id),
      [1, 2, 3]
    );
  });

  it('uses ID when display orders are equal', () => {
    const tasks = [
      { id: 30, displayOrder: 1 },
      { id: 10, displayOrder: 1 },
      { id: 20, displayOrder: 1 },
    ];

    assert.deepEqual(
      sortCategoryTasks(tasks).map((item) => item.id),
      [10, 20, 30]
    );
  });

  it('does not mutate original category or task arrays', () => {
    const categories = [
      { id: 2, name: 'Cleaning', displayOrder: 2 },
      { id: 1, name: 'Handyman', displayOrder: 1 },
    ];

    const tasks = [
      { id: 2, displayOrder: 2 },
      { id: 1, displayOrder: 1 },
    ];

    sortCategories(categories);
    sortCategoryTasks(tasks);

    assert.deepEqual(
      categories.map((item) => item.id),
      [2, 1]
    );

    assert.deepEqual(
      tasks.map((item) => item.id),
      [2, 1]
    );
  });
});
