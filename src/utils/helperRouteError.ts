export function getHelperRouteError(status: number | undefined, hasResponse: boolean, code?: string): string {
  if (!hasResponse) return 'Route service cannot be reached. Check your connection and retry.';
  if (status === 401) return 'Your session needs attention. Sign in again to load route details.';
  if (status === 403) return 'Route details are available only to the Helper assigned to this booking.';
  if (status === 404) return 'Route details are unavailable for this booking. Your booking remains active.';
  if (status === 409 && (code === 'STALE_LOCATION' || code === 'HELPER_OFFLINE')) {
    return 'A fresh Helper location is required. Keep location sharing on and retry.';
  }
  if (status === 409 && (code === 'MAPS_BOOKING_STATE' || code === 'ASSIGNMENT_CHANGED')) {
    return 'The booking assignment or status changed. Refresh the booking before retrying.';
  }
  if (status === 409 && code === 'UNAUTHORIZED_ACTOR') {
    return 'Route access is available only to the Helper assigned to this booking.';
  }
  if (status === 409) return 'The route is temporarily unavailable for the current booking. Refresh and retry.';
  if (status !== undefined && status >= 500) return 'The route service is temporarily unavailable. Retry shortly.';
  return 'Route details could not be loaded. Your booking remains active; please retry.';
}
