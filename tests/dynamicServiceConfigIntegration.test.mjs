import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { parseDynamicBookingConfig } from '../src/utils/dynamicBookingConfig.ts';
import { createDynamicBookingDraft } from '../src/utils/dynamicBookingDraft.ts';
import { validateDynamicBookingDraft } from '../src/utils/dynamicBookingValidation.ts';

describe('Task 4: Dynamic Service Configuration & Form Integration', () => {
  const baseFields = [
    {
      id: 'rooms',
      label: 'Number of rooms',
      type: 'NUMBER',
      required: true,
      defaultValue: 2,
      minimum: 1,
      maximum: 10,
      step: 1,
    },
    {
      id: 'notes',
      label: 'Extra notes',
      type: 'TEXT',
      required: false,
    },
  ];

  it('parses HOURLY, FIXED, QUANTITY, and PACKAGE backend responses', () => {
    const hourly = parseDynamicBookingConfig({
      schemaVersion: 1,
      categoryId: 1,
      taskId: 10,
      pricingModel: 'HOURLY',
      supportsInstant: true,
      supportsScheduled: true,
      fields: baseFields,
      duration: { minimum: 1, maximum: 8, step: 1, defaultValue: 2, unitLabel: 'hours' },
    });
    assert.ok(hourly);
    assert.equal(hourly.pricingModel, 'HOURLY');

    const fixed = parseDynamicBookingConfig({
      schemaVersion: 1,
      categoryId: 1,
      taskId: 11,
      pricingModel: 'FIXED',
      supportsInstant: false,
      supportsScheduled: true,
      fields: baseFields,
    });
    assert.ok(fixed);
    assert.equal(fixed.pricingModel, 'FIXED');

    const quantity = parseDynamicBookingConfig({
      schemaVersion: 1,
      categoryId: 1,
      taskId: 12,
      pricingModel: 'QUANTITY',
      supportsInstant: true,
      supportsScheduled: true,
      fields: baseFields,
      quantity: { minimum: 1, maximum: 5, step: 1, defaultValue: 1, unitLabel: 'units' },
    });
    assert.ok(quantity);
    assert.equal(quantity.pricingModel, 'QUANTITY');

    const pkg = parseDynamicBookingConfig({
      schemaVersion: 1,
      categoryId: 1,
      taskId: 13,
      pricingModel: 'PACKAGE',
      supportsInstant: true,
      supportsScheduled: false,
      fields: baseFields,
      packages: [
        { id: 'basic', name: 'Basic', active: true, displayOrder: 1 },
      ],
    });
    assert.ok(pkg);
    assert.equal(pkg.pricingModel, 'PACKAGE');
  });

  it('rejects unsupported schemaVersion or invalid configurations', () => {
    assert.equal(
      parseDynamicBookingConfig({
        schemaVersion: 99,
        categoryId: 1,
        taskId: 10,
        pricingModel: 'FIXED',
        supportsInstant: true,
        supportsScheduled: true,
        fields: [],
      }),
      null
    );
    assert.equal(parseDynamicBookingConfig(null), null);
  });

  it('applies backend defaults and validates required/numeric constraints', () => {
    const cfg = parseDynamicBookingConfig({
      schemaVersion: 1,
      categoryId: 1,
      taskId: 10,
      pricingModel: 'HOURLY',
      supportsInstant: true,
      supportsScheduled: true,
      fields: baseFields,
      duration: { minimum: 1, maximum: 8, step: 1, defaultValue: 3, unitLabel: 'hours' },
    });
    assert.ok(cfg);
    const draft = createDynamicBookingDraft(cfg);
    assert.equal(draft.durationHours, 3);
    const validDraft = { ...draft, fieldValues: { ...draft.fieldValues, rooms: 2 } };
    assert.equal(Object.keys(validateDynamicBookingDraft(cfg, validDraft)).length, 0);

    const invalidDraft = { ...draft, fieldValues: { ...draft.fieldValues, rooms: 99 } };
    const errors = validateDynamicBookingDraft(cfg, invalidDraft);
    assert.ok(Object.keys(errors).length > 0);
  });
});
