import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('CatalogServiceImage defaults resizeMode to cover and propagates optional resizeMode', () => {
  const source = fs.readFileSync(
    new URL('../src/components/customer/home/CatalogServiceImage.tsx', import.meta.url),
    'utf8'
  );
  assert.match(source, /ImageResizeMode/);
  assert.match(source, /resizeMode\?: ImageResizeMode/);
  assert.match(source, /resizeMode = 'cover'/);
  assert.match(source, /resizeMode=\{resizeMode\}/);
  assert.doesNotMatch(source, /resizeMode="contain"/);
});
