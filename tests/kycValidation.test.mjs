import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  getKycSubmitErrors,
  getKycSummaryMessage,
  getKycUploadErrorMessage,
  mapKycServerErrors,
  validateKycImage,
} from '../src/utils/kycValidation.ts';

const types = [
  'GOVERNMENT_ID_FRONT',
  'GOVERNMENT_ID_BACK',
  'ADDRESS_PROOF',
  'SELFIE_WITH_ID',
  'PROFILE_PHOTO',
];
const uploaded = types.map((type) => ({ type, uri: null, uploaded: true }));

describe('Helper KYC validation', () => {
  it('marks every missing document and the category at once', () => {
    const errors = getKycSubmitErrors([], []);
    assert.deepStrictEqual(Object.keys(errors), [...types, 'categories']);
    assert.match(getKycSummaryMessage(errors), /all required documents/);
  });

  it('marks only the rejected document', () => {
    const documents = uploaded.map((d) =>
      d.type === 'ADDRESS_PROOF' ? { ...d, status: 'REJECTED' } : d
    );
    assert.deepStrictEqual(Object.keys(getKycSubmitErrors(documents, [1])), ['ADDRESS_PROOF']);
  });

  it('passes a complete application', () => {
    const errors = getKycSubmitErrors(uploaded, [1]);
    assert.deepStrictEqual(errors, {});
    assert.strictEqual(getKycSummaryMessage(errors), '');
  });

  it('rejects wrong type, empty and oversized files', () => {
    assert.match(validateKycImage({ mimeType: 'application/pdf' }), /JPEG or PNG/);
    assert.match(validateKycImage({ name: 'id.heic' }), /JPEG or PNG/);
    assert.match(validateKycImage({ mimeType: 'image/png', size: 0 }), /empty/);
    assert.match(validateKycImage({ mimeType: 'image/jpeg', size: 6 * 1024 * 1024 }), /5 MB/);
    assert.strictEqual(validateKycImage({ mimeType: 'image/jpeg', size: 1000 }), null);
  });

  it('words upload failures for the helper', () => {
    assert.match(getKycUploadErrorMessage({ status: 413 }), /5 MB/);
    assert.match(getKycUploadErrorMessage({ isNetworkError: true }), /internet/);
    assert.strictEqual(getKycUploadErrorMessage({ userMessage: 'Nope' }), 'Nope');
  });

  it('maps backend field errors to KYC fields', () => {
    assert.deepStrictEqual(
      mapKycServerErrors({ 'documents.ADDRESS_PROOF': 'a', category_ids: 'b', other: 'c' }),
      { ADDRESS_PROOF: 'a', categories: 'b' }
    );
  });
});
