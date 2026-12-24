import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const subcategorySheetPath = path.resolve(
  process.cwd(),
  'src/components/customer/home/SubcategorySheet.tsx'
);
const customerHomePath = path.resolve(
  process.cwd(),
  'src/app/customer/(tabs)/index.tsx'
);

test('SubcategorySheet prioritizes task.imageUrl, then category.imageUrl, then local photographic fallback', () => {
  const source = fs.readFileSync(subcategorySheetPath, 'utf8');
  assert.match(source, /imageUrl=\{task\.imageUrl \?\? category\.imageUrl\}/);
  assert.match(
    source,
    /getServiceImage\(task\.name\)\s*\?\?\s*getCategoryPhotoFallback\(category\.name\)/
  );
});

test('Customer Home prioritizes category.imageUrl with local getCategoryPhoto fallback', () => {
  const source = fs.readFileSync(customerHomePath, 'utf8');
  assert.match(source, /<CatalogServiceImage\s+imageUrl=\{category\.imageUrl\}/);
  assert.match(source, /getCategoryPhoto\(category\.name\)/);
  assert.match(source, /<CatalogServiceImage\s+imageUrl=\{c\.imageUrl\}/);
  assert.match(source, /getCategoryPhoto\(c\.name\)/);
});
