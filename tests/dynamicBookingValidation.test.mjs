import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validateDynamicBookingField,
  validateDynamicBookingDraft,
  isDynamicBookingDraftValid,
} from '../src/utils/dynamicBookingValidation.ts';

const baseConfig = {
  schemaVersion: 1,
  categoryId: 1,
  taskId: 10,
  supportsInstant: true,
  supportsScheduled: true,
  pricingModel: 'FIXED',
  fields: [],
};

const baseDraft = {
  schemaVersion: 1,
  categoryId: 1,
  taskId: 10,
  fieldValues: {},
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

const textField = {
  id: 'instructions',
  label: 'Instructions',
  type: 'TEXT',
  required: true,
  maxLength: 20,
};

const numberField = {
  id: 'rooms',
  label: 'Rooms',
  type: 'NUMBER',
  required: true,
  minimum: 1,
  maximum: 10,
  step: 1,
};

const selectField = {
  id: 'option',
  label: 'Service option',
  type: 'SELECT',
  required: true,
  options: [
    { value: 'standard', label: 'Standard' },
    { value: 'premium', label: 'Premium' },
  ],
};

const multiSelectField = {
  ...selectField,
  type: 'MULTI_SELECT',
};

const booleanField = {
  id: 'confirmation',
  label: 'Confirmation',
  type: 'BOOLEAN',
  required: true,
};

const packageConfig = {
  ...baseConfig,
  pricingModel: 'PACKAGE',
  packages: [
    {
      id: 'active-package',
      name: 'Active package',
      active: true,
    },
    {
      id: 'inactive-package',
      name: 'Inactive package',
      active: false,
    },
  ],
};

test('accepts valid required text', () => {
  assert.equal(
    validateDynamicBookingField(textField, 'Test input'),
    null,
  );
});

test('rejects empty required text', () => {
  assert.ok(validateDynamicBookingField(textField, ''));
});

test('rejects whitespace-only required text', () => {
  assert.ok(validateDynamicBookingField(textField, '   '));
});

test('accepts empty optional text', () => {
  assert.equal(
    validateDynamicBookingField(
      { ...textField, required: false },
      '',
    ),
    null,
  );
});

test('rejects text exceeding maximum length', () => {
  assert.ok(
    validateDynamicBookingField(textField, 'a'.repeat(21)),
  );
});

test('rejects non-string text values', () => {
  assert.ok(validateDynamicBookingField(textField, 123));
});

test('accepts valid numeric input', () => {
  assert.equal(
    validateDynamicBookingField(numberField, 5),
    null,
  );
});

test('rejects number below minimum', () => {
  assert.ok(validateDynamicBookingField(numberField, 0));
});

test('rejects number above maximum', () => {
  assert.ok(validateDynamicBookingField(numberField, 11));
});

test('rejects number not aligned with step', () => {
  assert.ok(validateDynamicBookingField(numberField, 2.5));
});

test('rejects non-finite numbers', () => {
  assert.ok(validateDynamicBookingField(numberField, NaN));
  assert.ok(validateDynamicBookingField(numberField, Infinity));
});

test('rejects numeric strings', () => {
  assert.ok(validateDynamicBookingField(numberField, '5'));
});

test('accepts valid selection', () => {
  assert.equal(
    validateDynamicBookingField(selectField, 'standard'),
    null,
  );
});

test('rejects unknown selection', () => {
  assert.ok(
    validateDynamicBookingField(selectField, 'unknown'),
  );
});

test('accepts valid multiple selections', () => {
  assert.equal(
    validateDynamicBookingField(
      multiSelectField,
      ['standard', 'premium'],
    ),
    null,
  );
});

test('rejects duplicate multiple selections', () => {
  assert.ok(
    validateDynamicBookingField(
      multiSelectField,
      ['standard', 'standard'],
    ),
  );
});

test('rejects unknown multiple selections', () => {
  assert.ok(
    validateDynamicBookingField(
      multiSelectField,
      ['unknown'],
    ),
  );
});

test('rejects empty required multiple selection', () => {
  assert.ok(
    validateDynamicBookingField(multiSelectField, []),
  );
});

test('accepts boolean true', () => {
  assert.equal(
    validateDynamicBookingField(booleanField, true),
    null,
  );
});

test('accepts boolean false', () => {
  assert.equal(
    validateDynamicBookingField(booleanField, false),
    null,
  );
});

test('rejects unanswered required boolean', () => {
  assert.ok(
    validateDynamicBookingField(booleanField, null),
  );
});

test('rejects string boolean values', () => {
  assert.ok(
    validateDynamicBookingField(booleanField, 'false'),
  );
});

test('accepts valid fixed-price draft', () => {
  assert.equal(
    isDynamicBookingDraftValid(baseConfig, baseDraft),
    true,
  );
});

test('accepts valid hourly draft', () => {
  assert.equal(
    isDynamicBookingDraftValid(
      { ...baseConfig, pricingModel: 'HOURLY', duration },
      { ...baseDraft, durationHours: 2.5 },
    ),
    true,
  );
});

test('rejects invalid hourly duration', () => {
  const errors = validateDynamicBookingDraft(
    { ...baseConfig, pricingModel: 'HOURLY', duration },
    { ...baseDraft, durationHours: 100 },
  );

  assert.ok(errors.durationHours);
});

test('accepts valid quantity draft', () => {
  assert.equal(
    isDynamicBookingDraftValid(
      { ...baseConfig, pricingModel: 'QUANTITY', quantity },
      { ...baseDraft, quantity: 3 },
    ),
    true,
  );
});

test('rejects invalid quantity', () => {
  const errors = validateDynamicBookingDraft(
    { ...baseConfig, pricingModel: 'QUANTITY', quantity },
    { ...baseDraft, quantity: 0 },
  );

  assert.ok(errors.quantity);
});

test('accepts active package', () => {
  assert.equal(
    isDynamicBookingDraftValid(
      packageConfig,
      { ...baseDraft, packageId: 'active-package' },
    ),
    true,
  );
});

test('rejects inactive package', () => {
  const errors = validateDynamicBookingDraft(
    packageConfig,
    { ...baseDraft, packageId: 'inactive-package' },
  );

  assert.ok(errors.packageId);
});

test('rejects missing package selection', () => {
  const errors = validateDynamicBookingDraft(
    packageConfig,
    baseDraft,
  );

  assert.ok(errors.packageId);
});

test('rejects mismatched category identifier', () => {
  const errors = validateDynamicBookingDraft(
    baseConfig,
    { ...baseDraft, categoryId: 99 },
  );

  assert.ok(errors.configuration);
});

test('rejects mismatched task identifier', () => {
  const errors = validateDynamicBookingDraft(
    baseConfig,
    { ...baseDraft, taskId: 99 },
  );

  assert.ok(errors.configuration);
});

test('rejects mismatched schema version', () => {
  const errors = validateDynamicBookingDraft(
    baseConfig,
    { ...baseDraft, schemaVersion: 99 },
  );

  assert.ok(errors.configuration);
});

test('rejects unavailable service', () => {
  const errors = validateDynamicBookingDraft(
    {
      ...baseConfig,
      supportsInstant: false,
      supportsScheduled: false,
    },
    baseDraft,
  );

  assert.ok(errors.availability);
});

test('rejects incompatible pricing inputs', () => {
  const errors = validateDynamicBookingDraft(
    baseConfig,
    { ...baseDraft, quantity: 2 },
  );

  assert.ok(errors.pricingModel);
});

test('rejects outdated field values', () => {
  const errors = validateDynamicBookingDraft(
    baseConfig,
    {
      ...baseDraft,
      fieldValues: { outdated: 'value' },
    },
  );

  assert.ok(errors.fieldValues);
});

test('reports required field errors using field prefix', () => {
  const errors = validateDynamicBookingDraft(
    { ...baseConfig, fields: [textField] },
    baseDraft,
  );

  assert.ok(errors['field:instructions']);
});

test('accepts valid configured field values', () => {
  assert.equal(
    isDynamicBookingDraftValid(
      { ...baseConfig, fields: [textField, booleanField] },
      {
        ...baseDraft,
        fieldValues: {
          instructions: 'Test input',
          confirmation: false,
        },
      },
    ),
    true,
  );
});

test('rejects invalid service configuration', () => {
  const errors = validateDynamicBookingDraft(
    { ...baseConfig, schemaVersion: 99 },
    baseDraft,
  );

  assert.ok(errors.configuration);
});