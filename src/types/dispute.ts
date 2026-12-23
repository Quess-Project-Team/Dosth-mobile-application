export type DisputeCategory =
  | 'GENERAL'
  | 'SAFETY'
  | 'BEHAVIOR'
  | 'SERVICE_QUALITY'
  | 'BILLING_OVERTIME'
  | 'DAMAGE'
  | 'OTHER';

export type DisputeStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'REJECTED';

export interface CreateDisputeRequest {
  description: string;
  category?: DisputeCategory;
}

export interface DisputeItem {
  id: number;
  status: DisputeStatus;
  category: DisputeCategory;
  description: string;
  resolution?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  raisedAtBookingStatus?: string | null;
}

export const DISPUTE_DESCRIPTION_MAX_LENGTH = 2000;

export const DISPUTE_CATEGORIES: readonly DisputeCategory[] = [
  'GENERAL',
  'SAFETY',
  'BEHAVIOR',
  'SERVICE_QUALITY',
  'BILLING_OVERTIME',
  'DAMAGE',
  'OTHER',
] as const;

export const DISPUTE_CATEGORY_LABELS: Record<DisputeCategory, string> = {
  GENERAL: 'General',
  SAFETY: 'Safety Concern',
  BEHAVIOR: 'Behavior',
  SERVICE_QUALITY: 'Service Quality',
  BILLING_OVERTIME: 'Billing & Overtime',
  DAMAGE: 'Property Damage',
  OTHER: 'Other',
};
