import type { User } from '../types/auth';
import type { ParsedApiError } from '../utils/apiError';

export const ACCOUNT_RESTRICTION_CODES = new Set([
  'HELPER_ACCOUNT_DEACTIVATED',
  'HELPER_ACCOUNT_SUSPENDED',
  'HELPER_ACCOUNT_RESTRICTED',
  'ACCOUNT_SUSPENDED',
  'ACCOUNT_NOT_ACTIVE',
]);

export interface ForbiddenHandlerDeps {
  parseError: (error: unknown) => Pick<
    ParsedApiError,
    'status' | 'code' | 'userMessage' | 'isNetworkError' | 'isTimeout'
  >;
  fetchCurrentUser: () => Promise<User>;
  clearTokens: () => Promise<void>;
  saveUser: (user: User) => Promise<void>;
  invalidateRefreshSession: () => void;
  onSessionCleared: () => void;
  onUserUpdated: (user: User) => void;
  navigate: (route: string) => void;
  notify: (title: string, message: string) => void;
}

export function getRoleHomeRoute(user: User): string {
  if (user.role === 'CUSTOMER') {
    return '/customer/(tabs)';
  }
  if (user.role === 'HELPER') {
    if (user.approvalStatus === 'APPROVED') {
      return '/helper/(tabs)';
    }
    return '/helper/kyc';
  }
  return '/(auth)/login';
}

export function createForbiddenHandler(deps: ForbiddenHandlerDeps) {
  let sessionGeneration = 0;
  let revalidationPromise: Promise<void> | null = null;
  let restrictionPromise: Promise<void> | null = null;
  let lastRedirectRoute: string | null = null;
  let lastNoticeKey: string | null = null;

  function getSessionGeneration(): number {
    return sessionGeneration;
  }

  function resetForNewSession() {
    sessionGeneration += 1;
    revalidationPromise = null;
    restrictionPromise = null;
    lastRedirectRoute = null;
    lastNoticeKey = null;
  }

  function navigateOnce(route: string) {
    if (lastRedirectRoute === route) {
      return;
    }
    lastRedirectRoute = route;
    deps.navigate(route);
  }

  function notifyOnce(key: string, title: string, message: string) {
    if (lastNoticeKey === key) {
      return;
    }
    lastNoticeKey = key;
    deps.notify(title, message);
  }

  async function clearSessionAndRedirect(generation: number) {
    if (generation !== sessionGeneration) return;
    deps.invalidateRefreshSession();
    await deps.clearTokens();
    if (generation !== sessionGeneration) return;
    deps.onSessionCleared();
    navigateOnce('/(auth)/login');
  }

  async function handleForbiddenError(
    error: unknown,
    requestUrl?: string,
    requestGeneration?: number
  ): Promise<void> {
    if (
      requestGeneration !== undefined &&
      requestGeneration !== sessionGeneration
    ) {
      return;
    }

    const parsed = deps.parseError(error);
    if (parsed.status !== 403) {
      return;
    }

    const generation = sessionGeneration;
    const code = parsed.code;

    // 1. HELPER_NOT_ELIGIBLE: preserve session, redirect to /helper/kyc without refresh
    if (code === 'HELPER_NOT_ELIGIBLE') {
      navigateOnce('/helper/kyc');
      return;
    }

    // 2. Suspended / deactivated / restricted / inactive account codes
    if (code && ACCOUNT_RESTRICTION_CODES.has(code)) {
      if (!restrictionPromise) {
        restrictionPromise = (async () => {
          try {
            await clearSessionAndRedirect(generation);
            if (generation === sessionGeneration) {
              notifyOnce(
                `${generation}:${code}`,
                'Account Restricted',
                parsed.userMessage
              );
            }
          } finally {
            restrictionPromise = null;
          }
        })();
      }
      await restrictionPromise;
      return;
    }

    // 3. FORBIDDEN on protected endpoints (skip if /auth/me itself failed)
    if (code === 'FORBIDDEN' && !requestUrl?.includes('/auth/me')) {
      if (!revalidationPromise) {
        revalidationPromise = (async () => {
          try {
            const verifiedUser = await deps.fetchCurrentUser();
            if (generation !== sessionGeneration) return;
            await deps.saveUser(verifiedUser);
            if (generation !== sessionGeneration) return;
            deps.onUserUpdated(verifiedUser);
            navigateOnce(getRoleHomeRoute(verifiedUser));
          } catch (meError) {
            if (generation !== sessionGeneration) return;
            const meParsed = deps.parseError(meError);
            if (
              meParsed.status === 401 ||
              meParsed.status === 403 ||
              meParsed.status === 404
            ) {
              await clearSessionAndRedirect(generation);
            }
            // HTTP 429, 503, network/timeout -> preserve session for recovery
          } finally {
            revalidationPromise = null;
          }
        })();
      }
      await revalidationPromise;
    }

    // 4. Unknown or missing 403 codes: preserve session, no automatic logout or retry
  }

  return {
    handleForbiddenError,
    resetForNewSession,
    getSessionGeneration,
  };
}
