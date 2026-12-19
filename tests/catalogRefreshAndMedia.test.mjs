import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { resolveCatalogImageUrl } from '../src/utils/catalogImageUrl.ts';
import {
  sortCategories,
  sortCategoryTasks,
  getActiveCategoryTasks,
} from '../src/utils/catalogOrdering.ts';

describe('Task 3: Catalog Media Safety & Availability', () => {
  describe('resolveCatalogImageUrl', () => {
    const httpBase = 'http://localhost:8080/api/v1';
    const httpsBase = 'https://api.dosth.app/api/v1';

    it('preserves valid version query parameters on relative and absolute URLs', () => {
      assert.equal(
        resolveCatalogImageUrl('/api/v1/catalog-media/categories/1/image?v=42', httpBase),
        'http://localhost:8080/api/v1/catalog-media/categories/1/image?v=42'
      );
      assert.equal(
        resolveCatalogImageUrl('https://api.dosth.app/api/v1/catalog-media/tasks/5/image?v=9', httpsBase),
        'https://api.dosth.app/api/v1/catalog-media/tasks/5/image?v=9'
      );
    });

    it('rejects unsafe origins, protocols, embedded credentials, and malformed paths', () => {
      assert.equal(resolveCatalogImageUrl('//evil.com/img.png', httpBase), undefined);
      assert.equal(resolveCatalogImageUrl('javascript:alert(1)', httpBase), undefined);
      assert.equal(resolveCatalogImageUrl('ftp://files.example.com/a.png', httpBase), undefined);
      assert.equal(resolveCatalogImageUrl('https://user:pass@api.dosth.app/img.png', httpsBase), undefined);
      assert.equal(resolveCatalogImageUrl('http://api.dosth.app/img.png', httpsBase), undefined);
      assert.equal(resolveCatalogImageUrl('/img\\bad.png', httpBase), undefined);
      assert.equal(resolveCatalogImageUrl('/img bad.png', httpBase), undefined);
      assert.equal(resolveCatalogImageUrl('', httpBase), undefined);
      assert.equal(resolveCatalogImageUrl(null, httpBase), undefined);
    });
  });

  describe('Catalog Ordering & Active Filtering', () => {
    it('keeps Instant Help (emerg) first and sorts remaining categories by displayOrder then id', () => {
      const sorted = sortCategories([
        { id: 3, name: 'Plumbing', description: null, active: true, startingHourlyRate: 200, minimumHours: 1, displayOrder: 2 },
        { id: 1, name: 'Cleaning', description: null, active: true, startingHourlyRate: 150, minimumHours: 1, displayOrder: 2 },
        { id: 5, name: 'Emergency Instant Help', description: null, active: true, startingHourlyRate: 300, minimumHours: 1, displayOrder: 10 },
      ]);
      assert.deepEqual(sorted.map((c) => c.id), [5, 1, 3]);
    });

    it('filters out inactive tasks and tasks from other categories', () => {
      const tasks = [
        { id: 10, categoryId: 1, name: 'Inactive', description: null, active: false, displayOrder: 1 },
        { id: 11, categoryId: 2, name: 'Other Cat', description: null, active: true, displayOrder: 1 },
        { id: 12, categoryId: 1, name: 'Active B', description: null, active: true, displayOrder: 2 },
        { id: 13, categoryId: 1, name: 'Active A', description: null, active: true, displayOrder: 1 },
      ];
      const active = getActiveCategoryTasks(tasks, 1);
      assert.deepEqual(active.map((t) => t.id), [13, 12]);
      assert.deepEqual(sortCategoryTasks(tasks).map((t) => t.id), [10, 11, 13, 12]);
    });
  });
});
