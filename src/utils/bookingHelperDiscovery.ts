export type HelperDiscoveryBookingType = 'NOW' | 'SCHEDULE';

export interface HelperDiscoveryInput {
  categoryId: number;
  taskId: number | null;
  latitude: number;
  longitude: number;
  bookingType: HelperDiscoveryBookingType;
  scheduledAt: string | null;
  estimatedHours: number;
}

export interface HelperDiscoveryRequestParams {
  categoryId: number;
  taskId: number;
  latitude: number;
  longitude: number;
  page: number;
  size: number;
  scheduledAt?: string;
  durationHours?: number;
}

export function buildHelperDiscoveryContextKey(
  input: HelperDiscoveryInput
): string | null {
  if (
    !input.categoryId ||
    !input.taskId ||
    !Number.isFinite(input.latitude) ||
    !Number.isFinite(input.longitude)
  ) {
    return null;
  }
  const whenPart =
    input.bookingType === 'SCHEDULE'
      ? `SCHEDULE:${input.scheduledAt ?? 'UNSET'}:${input.estimatedHours}`
      : 'NOW';
  return `${input.categoryId}:${input.taskId}:${input.latitude},${input.longitude}:${whenPart}`;
}

export function buildHelperDiscoveryParams(
  input: HelperDiscoveryInput,
  page: number = 0,
  size: number = 20
): HelperDiscoveryRequestParams | null {
  if (
    !input.categoryId ||
    !input.taskId ||
    !Number.isFinite(input.latitude) ||
    !Number.isFinite(input.longitude)
  ) {
    return null;
  }
  if (input.bookingType === 'SCHEDULE' && !input.scheduledAt) {
    return null;
  }

  return {
    categoryId: input.categoryId,
    taskId: input.taskId,
    latitude: input.latitude,
    longitude: input.longitude,
    page,
    size,
    ...(input.bookingType === 'SCHEDULE' && input.scheduledAt
      ? { scheduledAt: input.scheduledAt, durationHours: input.estimatedHours }
      : {}),
  };
}

export function getVisibleHelpersForSection<T extends { helperId: number }>(
  helpers: T[],
  expanded: boolean,
  selectedHelperId?: number,
  defaultLimit: number = 2
): T[] {
  if (expanded || helpers.length <= defaultLimit) {
    return helpers;
  }
  const initial = helpers.slice(0, defaultLimit);
  if (
    selectedHelperId !== undefined &&
    !initial.some((h) => h.helperId === selectedHelperId)
  ) {
    const selected = helpers.find((h) => h.helperId === selectedHelperId);
    if (selected) {
      return [...initial, selected];
    }
  }
  return initial;
}
