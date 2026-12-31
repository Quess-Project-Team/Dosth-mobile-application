import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const welcomePath = path.resolve(process.cwd(), 'src/app/(auth)/welcome.tsx');
const loginPath = path.resolve(process.cwd(), 'src/app/(auth)/login.tsx');

test('welcome.tsx conditionally applies customerHero, customerHeadline, and customer button styles for CUSTOMER role', () => {
  const source = fs.readFileSync(welcomePath, 'utf8');
  assert.match(source, /role === 'CUSTOMER' \?/);
  assert.match(source, /styles\.customerHero/);
  assert.match(source, /styles\.customerHeadline/);
  assert.match(source, /styles\.customerSelectedRole/);
  assert.match(source, /styles\.customerLoginButton/);
  assert.match(source, /styles\.customerLoginButtonText/);
  assert.match(source, /styles\.customerCreateButton/);
  assert.match(source, /styles\.customerCreateButtonText/);
  assert.match(source, /styles\.customerHeroOverlay/);
  assert.match(source, /helper-illustration\.webp/);
});

test('login.tsx conditionally applies customerHero, customerSelectedRole, customerInput, and customer button styles for isCustomer', () => {
  const source = fs.readFileSync(loginPath, 'utf8');
  assert.match(source, /isCustomer \?/);
  assert.match(source, /styles\.customerHero/);
  assert.match(source, /styles\.customerSelectedRole/);
  assert.match(source, /styles\.customerInput/);
  assert.match(source, /styles\.customerLoginButton/);
  assert.match(source, /styles\.customerLoginButtonText/);
  assert.match(source, /styles\.customerCreateButton/);
  assert.match(source, /styles\.customerCreateButtonText/);
  assert.match(source, /styles\.customerHeroOverlay/);
});
