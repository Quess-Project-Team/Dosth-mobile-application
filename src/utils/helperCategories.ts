import type { KycCategory } from '../types/kyc';

/**
 * Builds the ids to send to PUT /helpers/me/categories: only selections that are
 * still in the active list, without duplicates. The backend rejects inactive ids.
 */
export function toSavableCategoryIds(selectedIds: number[], available: KycCategory[]): number[] {
  const activeIds = new Set(available.filter((c) => c.active).map((c) => c.id));
  return [...new Set(selectedIds)].filter((id) => activeIds.has(id));
}
