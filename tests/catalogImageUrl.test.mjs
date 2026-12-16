import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveCatalogImageUrl } from '../src/utils/catalogImageUrl.ts';

const API_BASE_URL = 'http://localhost:8080/api/v1';
const HTTPS_API_BASE_URL = 'https://api.example.com/api/v1';

test('preserves absolute HTTPS image URLs', () => {
  const url = 'https://cdn.example.com/cleaning.png';

  assert.equal(
    resolveCatalogImageUrl(url, API_BASE_URL),
    url
  );
});

test('resolves root-relative catalog image paths', () => {
  assert.equal(
    resolveCatalogImageUrl(
      '/api/v1/catalog-media/categories/1/image',
      API_BASE_URL
    ),
    'http://localhost:8080/api/v1/catalog-media/categories/1/image'
  );
});

test('resolves API-relative catalog image paths', () => {
  assert.equal(
    resolveCatalogImageUrl(
      'catalog-media/categories/1/image',
      API_BASE_URL
    ),
    'http://localhost:8080/api/v1/catalog-media/categories/1/image'
  );
});

test('handles missing and empty image URLs', () => {
  for (const value of [null, undefined, '', '   ']) {
    assert.equal(
      resolveCatalogImageUrl(value, API_BASE_URL),
      undefined
    );
  }
});

test('rejects unsupported URL schemes', () => {
  for (const value of [
    'javascript:alert(1)',
    'file:///image.png',
    'ftp://example.com/image.png',
    'data:image/png;base64,abc',
  ]) {
    assert.equal(
      resolveCatalogImageUrl(value, API_BASE_URL),
      undefined
    );
  }
});

test('rejects protocol-relative and ambiguous URLs', () => {
  for (const value of [
    '//example.com/image.png',
    'catalog-media\\image.png',
    'catalog-media/my image.png',
  ]) {
    assert.equal(
      resolveCatalogImageUrl(value, API_BASE_URL),
      undefined
    );
  }
});

test('rejects HTTP images in HTTPS environments', () => {
  assert.equal(
    resolveCatalogImageUrl(
      'http://example.com/image.png',
      HTTPS_API_BASE_URL
    ),
    undefined
  );
});

test('supports HTTP images during local development', () => {
  const url = 'http://localhost:8080/image.png';

  assert.equal(
    resolveCatalogImageUrl(url, API_BASE_URL),
    url
  );
});

test('preserves image cache version parameters', () => {
  assert.equal(
    resolveCatalogImageUrl(
      'catalog-media/tasks/5/image?v=123',
      API_BASE_URL
    ),
    'http://localhost:8080/api/v1/catalog-media/tasks/5/image?v=123'
  );
});

test('rejects URLs containing credentials', () => {
  assert.equal(
    resolveCatalogImageUrl(
      'https://user:password@example.com/image.png',
      API_BASE_URL
    ),
    undefined
  );
});

test('handles invalid API base URLs', () => {
  assert.equal(
    resolveCatalogImageUrl(
      'catalog-media/image.png',
      'invalid-url'
    ),
    undefined
  );
});

test('handles API base URLs with trailing slashes', () => {
  assert.equal(
    resolveCatalogImageUrl(
      'catalog-media/image.png',
      `${API_BASE_URL}/`
    ),
    'http://localhost:8080/api/v1/catalog-media/image.png'
  );
});