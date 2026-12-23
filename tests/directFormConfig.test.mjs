import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseDynamicBookingConfig } from '../src/utils/dynamicBookingConfig.ts';

const catalogServicePath = path.resolve(
  process.cwd(),
  'src/services/customerCatalogService.ts'
);
const bookingScreenPath = path.resolve(
  process.cwd(),
  'src/app/customer/booking.tsx'
);

test('parseDynamicBookingConfig accepts configuration-independent DIRECT HOURLY fallback with empty fields and no configurationId', () => {
  const directFallbackPayload = {
    schemaVersion: 1,
    categoryId: 12,
    taskId: 45,
    pricingModel: 'HOURLY',
    supportsInstant: true,
    supportsScheduled: false,
    fields: [],
    duration: {
      minimum: 1,
      maximum: 8,
      step: 1,
      defaultValue: 2,
      unitLabel: 'hours',
    },
  };

  const parsed = parseDynamicBookingConfig(directFallbackPayload);
  assert.ok(parsed);
  assert.equal(parsed.pricingModel, 'HOURLY');
  assert.deepEqual(parsed.fields, []);
  assert.equal(parsed.supportsInstant, true);
  assert.equal(parsed.supportsScheduled, false);
  if (parsed.pricingModel === 'HOURLY') {
    assert.equal(parsed.duration.minimum, 1);
    assert.equal(parsed.duration.maximum, 8);
    assert.equal(parsed.duration.step, 1);
  }
});

test('parseDynamicBookingConfig rejects invalid HOURLY config without duration constraints', () => {
  const invalidPayload = {
    schemaVersion: 1,
    categoryId: 12,
    taskId: 45,
    pricingModel: 'HOURLY',
    supportsInstant: true,
    supportsScheduled: false,
    fields: [],
  };

  assert.equal(parseDynamicBookingConfig(invalidPayload), null);
});

test('getTaskFormConfig accepts assignmentMode and sends assignmentMode=DIRECT only for DIRECT', () => {
  const source = fs.readFileSync(catalogServicePath, 'utf8');
  assert.match(source, /getTaskFormConfig\(\s*categoryId:\s*number,\s*taskId:\s*number,\s*assignmentMode\?:\s*'AUTOMATIC'\s*\|\s*'DIRECT'/);
  assert.match(source, /assignmentMode === 'DIRECT'\s*\?\s*\{\s*params:\s*\{\s*assignmentMode:\s*'DIRECT'\s*\}\s*\}\s*:\s*undefined/);
});

test('booking.tsx passes assignmentMode to getTaskFormConfig and includes assignmentMode in dependencies', () => {
  const source = fs.readFileSync(bookingScreenPath, 'utf8');
  assert.match(
    source,
    /\.getTaskFormConfig\(categoryId,\s*taskId,\s*assignmentMode\)/
  );
  assert.match(source, /\[assignmentMode,\s*categoryId,\s*selectedTaskIds\]/);
});
