/** A finished job as shown in the helper's Jobs tab. */
export interface HelperJobSummary {
  id: number;
  category: string;
  status: string;
  address: string;
  date: string | null;
  amount: number | null;
}

const DONE_STATUSES = ['COMPLETED', 'PAID', 'DISPUTED'];

const text = (value: unknown) => (typeof value === 'string' ? value : '');

/** Accepts both the helper (snake_case) and lifecycle (camelCase) booking shapes. */
export function toCompletedJobs(content: unknown): HelperJobSummary[] {
  if (!Array.isArray(content)) return [];

  return content
    .filter((item): item is Record<string, any> => Boolean(item) && typeof item === 'object')
    .filter((item) => DONE_STATUSES.includes(item.status))
    .map((item) => {
      const amount = Number(
        item.billing_summary?.totalAmount ??
          item.recorded_bill?.totalAmount ??
          item.finalAmount ??
          NaN
      );
      return {
        id: Number(item.id),
        category: text(item.category) || text(item.categoryName) || 'Service',
        status: item.status,
        address: text(item.address) || text(item.addressText),
        date:
          text(item.ended_at) ||
          text(item.endedAt) ||
          text(item.scheduled_at) ||
          text(item.scheduledAt) ||
          text(item.timeline?.created_at) ||
          text(item.createdAt) ||
          null,
        amount: Number.isFinite(amount) ? amount : null,
      };
    });
}
