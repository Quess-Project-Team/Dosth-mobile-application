import { describe, it } from 'node:test';
import assert from 'node:assert';
import { toSavableCategoryIds } from '../src/utils/helperCategories.ts';

const available = [
  { id: 1, name: 'Cleaning', active: true },
  { id: 2, name: 'Cooking', active: true },
  { id: 3, name: 'Retired', active: false },
];

describe('toSavableCategoryIds', () => {
  it('drops inactive and unknown selections', () => {
    assert.deepStrictEqual(toSavableCategoryIds([1, 3, 99], available), [1]);
  });
  it('removes duplicates', () => {
    assert.deepStrictEqual(toSavableCategoryIds([2, 2, 1], available), [2, 1]);
  });
  it('returns an empty list when nothing savable remains', () => {
    assert.deepStrictEqual(toSavableCategoryIds([3], available), []);
  });
});
