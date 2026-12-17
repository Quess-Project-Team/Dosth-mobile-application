import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isDynamicBookingConfig,
  parseDynamicBookingConfig,
} from '../src/utils/dynamicBookingConfig.ts';

const baseConfig = {
  schemaVersion: 1,
  categoryId: 1,
  taskId: 10,
  supportsInstant: true,
  supportsScheduled: true,
  fields: [],
  pricingModel: 'FIXED',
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
  defaultValue: 2,
  unitLabel: 'units',
};

const servicePackage = {
  id: 'package-1',
  name: 'Test Package',
  active: true,
};

const textField = {
  id: 'instructions',
  label: 'Instructions',
  type: 'TEXT',
  required: false,
  maxLength: 200,
};

const selectField = {
  id: 'service-option',
  label: 'Service option',
  type: 'SELECT',
  required: true,
  options: [
    { value: 'standard', label: 'Standard' },
    { value: 'premium', label: 'Premium' },
  ],
};

test('accepts fixed-price configuration', () => {
  assert.equal(isDynamicBookingConfig(baseConfig), true);
});

test('accepts hourly configuration', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'HOURLY',
    duration,
  }), true);
});

test('accepts quantity configuration', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'QUANTITY',
    quantity,
  }), true);
});

test('accepts package configuration', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'PACKAGE',
    packages: [servicePackage],
  }), true);
});

test('rejects null configuration', () => {
  assert.equal(isDynamicBookingConfig(null), false);
});

test('rejects array configuration', () => {
  assert.equal(isDynamicBookingConfig([]), false);
});

test('rejects unsupported schema version', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    schemaVersion: 99,
  }), false);
});

test('rejects invalid category identifier', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    categoryId: 0,
  }), false);
});

test('rejects invalid task identifier', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    taskId: '10',
  }), false);
});

test('rejects unsupported pricing model', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'UNKNOWN',
  }), false);
});

test('rejects invalid booking mode flags', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    supportsInstant: 'true',
  }), false);
});

test('rejects missing hourly duration', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'HOURLY',
  }), false);
});

test('rejects invalid duration constraints', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'HOURLY',
    duration: { ...duration, step: 0 },
  }), false);
});

test('rejects invalid quantity constraints', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'QUANTITY',
    quantity: { ...quantity, defaultValue: 100 },
  }), false);
});

test('accepts valid text field', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [textField],
  }), true);
});

test('rejects duplicate field identifiers', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [textField, textField],
  }), false);
});

test('rejects unsafe field identifiers', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [{ ...textField, id: '__proto__' }],
  }), false);
});

test('rejects invalid text length constraint', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [{ ...textField, maxLength: -1 }],
  }), false);
});

test('accepts valid selection options', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [selectField],
  }), true);
});

test('rejects empty selection options', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [{ ...selectField, options: [] }],
  }), false);
});

test('rejects duplicate selection options', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [{
      ...selectField,
      options: [
        { value: 'same', label: 'First' },
        { value: 'same', label: 'Second' },
      ],
    }],
  }), false);
});

test('rejects unsupported field type', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [{ ...textField, type: 'UNKNOWN' }],
  }), false);
});

test('rejects invalid numeric field bounds', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    fields: [{
      id: 'rooms',
      label: 'Rooms',
      type: 'NUMBER',
      required: true,
      minimum: 10,
      maximum: 1,
    }],
  }), false);
});

test('rejects duplicate package identifiers', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'PACKAGE',
    packages: [servicePackage, servicePackage],
  }), false);
});

test('rejects invalid package status', () => {
  assert.equal(isDynamicBookingConfig({
    ...baseConfig,
    pricingModel: 'PACKAGE',
    packages: [{
      ...servicePackage,
      active: 'true',
    }],
  }), false);
});

test('returns valid parsed configuration', () => {
  assert.deepEqual(
    parseDynamicBookingConfig(baseConfig),
    baseConfig,
  );
});

test('returns null for invalid configuration', () => {
  assert.equal(parseDynamicBookingConfig({}), null);
});