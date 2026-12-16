import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isValidNumericConstraint,
  isValidNumericValue,
  changeNumericValue,
} from '../src/utils/dynamicBookingConstraints.ts';

const quantity = {
  minimum: 1,
  maximum: 10,
  step: 1,
  defaultValue: 2,
  unitLabel: 'units',
};

const duration = {
  minimum: 1,
  maximum: 8,
  step: 0.5,
  defaultValue: 2,
  unitLabel: 'hours',
};

test('accepts valid quantity constraints', () => {
  assert.equal(isValidNumericConstraint(quantity), true);
});

test('accepts fractional duration constraints', () => {
  assert.equal(isValidNumericConstraint(duration), true);
});

test('rejects negative minimum', () => {
  assert.equal(
    isValidNumericConstraint({ ...quantity, minimum: -1 }),
    false
  );
});

test('rejects maximum below minimum', () => {
  assert.equal(
    isValidNumericConstraint({ ...quantity, maximum: 0 }),
    false
  );
});

test('rejects zero increment', () => {
  assert.equal(
    isValidNumericConstraint({ ...quantity, step: 0 }),
    false
  );
});

test('rejects default outside permitted range', () => {
  assert.equal(
    isValidNumericConstraint({ ...quantity, defaultValue: 11 }),
    false
  );
});

test('rejects default not aligned with increment', () => {
  assert.equal(
    isValidNumericConstraint({ ...quantity, defaultValue: 2.5 }),
    false
  );
});

test('rejects missing unit label', () => {
  assert.equal(
    isValidNumericConstraint({ ...quantity, unitLabel: '' }),
    false
  );
});

test('accepts valid numeric value', () => {
  assert.equal(isValidNumericValue(5, quantity), true);
});

test('rejects value below minimum', () => {
  assert.equal(isValidNumericValue(0, quantity), false);
});

test('rejects value above maximum', () => {
  assert.equal(isValidNumericValue(11, quantity), false);
});

test('rejects non-finite numeric values', () => {
  assert.equal(isValidNumericValue(NaN, quantity), false);
  assert.equal(isValidNumericValue(Infinity, quantity), false);
});

test('rejects value not aligned with increment', () => {
  assert.equal(isValidNumericValue(2.5, quantity), false);
});

test('increments quantity correctly', () => {
  assert.equal(changeNumericValue(2, 1, quantity), 3);
});

test('decrements quantity correctly', () => {
  assert.equal(changeNumericValue(2, -1, quantity), 1);
});

test('prevents exceeding maximum', () => {
  assert.equal(changeNumericValue(10, 1, quantity), 10);
});

test('prevents going below minimum', () => {
  assert.equal(changeNumericValue(1, -1, quantity), 1);
});

test('supports fractional duration increments', () => {
  assert.equal(changeNumericValue(2, 1, duration), 2.5);
});

test('supports fractional duration decrements', () => {
  assert.equal(changeNumericValue(2, -1, duration), 1.5);
});

test('recovers from invalid current value', () => {
  assert.equal(changeNumericValue(NaN, 1, quantity), 3);
});

test('rejects invalid constraint during adjustment', () => {
  assert.equal(
    changeNumericValue(2, 1, { ...quantity, step: 0 }),
    null
  );
});