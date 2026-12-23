import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  getHelperDisplayName,
  getNicknameValidationError,
  NICKNAME_REGEX,
} from '../src/utils/helperNickname.ts';

describe('Helper nickname validation', () => {
  it('accepts English letters after trimming outer whitespace', () => {
    assert.equal(NICKNAME_REGEX.test('Shiva'), true);
    assert.equal(getNicknameValidationError('  Shiva  '), '');
  });

  it('rejects empty values, spaces, unsupported characters, and values over 50 characters', () => {
    assert.equal(getNicknameValidationError('   '), 'Enter a nickname.');
    assert.match(getNicknameValidationError('Shiva Raj'), /English letters only/);
    assert.match(getNicknameValidationError('Shiva_1'), /English letters only/);
    assert.match(getNicknameValidationError('a'.repeat(51)), /50 characters or fewer/);
  });
});

describe('Helper nickname display name', () => {
  it('prefers nickname, then full name, then auth user name, then Helper', () => {
    assert.equal(
      getHelperDisplayName({ nickname: '  Shiva ', full_name: 'Registered Name' }, { name: 'Auth Name' }),
      'Shiva'
    );
    assert.equal(
      getHelperDisplayName({ nickname: null, full_name: '  Registered Name ' }, { name: 'Auth Name' }),
      'Registered Name'
    );
    assert.equal(
      getHelperDisplayName({ nickname: null, full_name: ' ' }, { name: ' Auth Name ' }),
      'Auth Name'
    );
    assert.equal(getHelperDisplayName(null, null), 'Helper');
  });
});

describe('Helper nickname endpoint contract', () => {
  it('patches only the nickname field on the existing helper profile endpoint', () => {
    const service = readFileSync(
      new URL('../src/services/helperService.ts', import.meta.url),
      'utf8'
    );
    assert.match(
      service,
      /async updateProfile\(payload: \{ nickname: string \}\): Promise<HelperProfile>/
    );
    assert.match(
      service,
      /api\.patch<HelperProfile>\('\/helpers\/me\/profile', \{\s*nickname: payload\.nickname,\s*\}\)/
    );
    assert.doesNotMatch(service, /full_name: payload\.nickname/);
  });
});
