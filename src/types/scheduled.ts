/** Scheduled Service Fulfilment (SSFE) DTOs. Field names match the backend (snake_case). */

export interface ScheduledFulfilment {
  status: string;
  assignment_generation: number;
  scheduled_at: string | null;
  reconfirmation_status: string | null;
  reconfirmed_at: string | null;
  readiness_status: string | null;
  readiness_checked_at: string | null;
}

export interface ReconfirmationResult {
  booking_id: number;
  assignment_generation: number;
  status: 'CONFIRMED' | 'UNAVAILABLE' | string;
  responded_at: string;
  response_deadline: string | null;
  readiness_due_at: string | null;
}

export interface ServiceAreaInput {
  latitude: number;
  longitude: number;
  radius_meters: number;
  valid_from: string;
  valid_until: string | null;
  active: boolean;
}

export interface ServiceArea extends ServiceAreaInput {
  id?: number;
}
