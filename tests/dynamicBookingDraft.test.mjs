import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createDynamicBookingDraft,
} from '../src/utils/dynamicBookingDraft.ts';

const baseConfig = {
  schemaVersion: 1,
  categoryId: 1,
  taskId: 10,
  supportsInstant: true,
  supportsScheduled: true,
  fields: [],
};

const duration = {
  minimum: 1,
  maximum: 8,
  step: 0.5,
  defaultValue: 2,
  unitLabel: 'hours',
};

const quantity = {
  minimum: 1,
  maximum: 10,
  step: 1,
  defaultValue: 3,
  unitLabel: 'units',
};

test('initializes hourly booking duration', () => {
  const draft = createDynamicBookingDraft({
    ...baseConfig,
    pricingModel: 'HOURLY',
    duration,
  });

  assert.equal(draft.durationHours, 2);
  assert.equal(draft.quantity, undefined);
});

test('initializes quantity-based booking', () => {
  const draft = createDynamicBookingDraft({
    ...baseConfig,
    pricingModel: 'QUANTITY',
    quantity,
  });

  assert.equal(draft.quantity, 3);
  assert.equal(draft.durationHours, undefined);
});

test('initializes fixed-price booking', () => {
  const draft = createDynamicBookingDraft({
    ...baseConfig,
    pricingModel: 'FIXED',
  });

  assert.equal(draft.durationHours, undefined);
  assert.equal(draft.quantity, undefined);
  assert.equal(draft.packageId, undefined);
});

test('does not automatically select a package', () => {
  const draft = createDynamicBookingDraft({
    ...baseConfig,
    pricingModel: 'PACKAGE',
    packages: [
      {
        id: 'test-package',
        name: 'Test Package',
        active: true,
      },
    ],
  });

  assert.equal(draft.packageId, undefined);
});

test('preserves configuration identifiers', () => {
  const draft = createDynamicBookingDraft({
    ...baseConfig,
    pricingModel: 'FIXED',
  });

  assert.equal(draft.categoryId, 1);
  assert.equal(draft.taskId, 10);
  assert.equal(draft.schemaVersion, 1);
});

test('initializes all supported field types', () => {
  const fields = [
    { id: 'name', type: 'TEXT' },
    { id: 'notes', type: 'TEXTAREA' },
    { id: 'count', type: 'NUMBER' },
    { id: 'choice', type: 'SELECT', options: [] },
    { id: 'choices', type: 'MULTI_SELECT', options: [] },
    { id: 'confirmed', type: 'BOOLEAN' },
  ].map((field) => ({
    ...field,
    label: field.id,
    required: false,
  }));

  const draft = createDynamicBookingDraft({
    ...baseConfig,
    pricingModel: 'FIXED',
    fields,
  });

  assert.equal(draft.fieldValues.name, '');
  assert.equal(draft.fieldValues.notes, '');
  assert.equal(draft.fieldValues.count, null);
  assert.equal(draft.fieldValues.choice, null);
  assert.deepEqual(draft.fieldValues.choices, []);
  assert.equal(draft.fieldValues.confirmed, null);
});

test('rejects duplicate field identifiers', () => {
  const field = {
    id: 'duplicate',
    label: 'Test field',
    type: 'TEXT',
    required: false,
  };

  assert.equal(
    createDynamicBookingDraft({
      ...baseConfig,
      pricingModel: 'FIXED',
      fields: [field, field],
    }),
    null
  );
});

test('rejects empty field identifiers', () => {
  assert.equal(
    createDynamicBookingDraft({
      ...baseConfig,
      pricingModel: 'FIXED',
      fields: [
        {
          id: ' ',
          label: 'Test field',
          type: 'TEXT',
          required: false,
        },
      ],
    }),
    null
  );
});

test('rejects invalid duration constraints', () => {
  assert.equal(
    createDynamicBookingDraft({
      ...baseConfig,
      pricingModel: 'HOURLY',
      duration: { ...duration, step: 0 },
    }),
    null
  );
});

test('rejects invalid quantity constraints', () => {
  assert.equal(
    createDynamicBookingDraft({
      ...baseConfig,
      pricingModel: 'QUANTITY',
      quantity: { ...quantity, defaultValue: 100 },
    }),
    null
  );
});

test('rejects unsupported pricing models', () => {
  assert.equal(
    createDynamicBookingDraft({
      ...baseConfig,
      pricingModel: 'UNKNOWN',
    }),
    null
  );
});

test('rejects unsupported field types', () => {
  assert.equal(
    createDynamicBookingDraft({
      ...baseConfig,
      pricingModel: 'FIXED',
      fields: [
        {
          id: 'unknown',
          label: 'Unknown field',
          type: 'UNKNOWN',
          required: false,
        },
      ],
    }),
    null
  );
});

test('creates independent draft state', () => {
  const config = {
    ...baseConfig,
    pricingModel: 'FIXED',
    fields: [
      {
        id: 'choices',
        label: 'Choices',
        type: 'MULTI_SELECT',
        required: false,
        options: [],
      },
    ],
  };

  const first = createDynamicBookingDraft(config);
  const second = createDynamicBookingDraft(config);

  first.fieldValues.choices.push('test');

  assert.deepEqual(second.fieldValues.choices, []);
});