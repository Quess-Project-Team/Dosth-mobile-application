import type { User } from '../types/auth';
import type { ParsedApiError } from '../utils/apiError';

export const ACCOUNT_RESTRICTION_CODES = new Set([
  'HELPER_ACCOUNT_DEACTIVATED',
  'HELPER_ACCOUNT_SUSPENDED',
  'HELPER_ACCOUNT_RESTRICTED',
  'ACCOUNT_SUSPENDED',
  'ACCOUNT_NOT_ACTIVE',
]);

export const ACCOUNT_NOT_FOUND_CODES = new Set([
  'CUSTOMER_NOT_FOUND',
  'NOT_FOUND',
]);

const TARGET_ACCOUNT_404_PATHS = new Set([
  '/customers/me',
  '/customers/me/addresses',
  '/helpers/me/kyc',
]);

export function isTargetAccountNotFoundEndpoint(url?: string): boolean {
  if (!url) return false;
  let path = url.trim();
  // Strip protocol/host if full URL
  const schemeIdx = path.indexOf('://');
  if (schemeIdx !== -1) {
    const pathStart = path.indexOf('/', schemeIdx + 3);
    path = pathStart !== -1 ? path.slice(pathStart) : '/';
  }
  // Strip query string and hash
  path = path.split('?')[0].split('#')[0];
  // Strip /api/v1 prefix if present
  if (path.startsWith('/api/v1/')) {
    path = path.slice('/api/v1'.length);
  }
  // Normalize trailing slash
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1);
  }
  return TARGET_ACCOUNT_404_PATHS.has(path);
}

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

  async function revalidateAccount(
    generation: number,
    redirectOnSuccess: boolean
  ): Promise<void> {
    if (!revalidationPromise) {
      revalidationPromise = (async () => {
        try {
          const verifiedUser = await deps.fetchCurrentUser();
          if (generation !== sessionGeneration) return;
          await deps.saveUser(verifiedUser);
          if (generation !== sessionGeneration) return;
          deps.onUserUpdated(verifiedUser);
          if (redirectOnSuccess) {
            navigateOnce(getRoleHomeRoute(verifiedUser));
          }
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
      await revalidateAccount(generation, true);
    }

    // 4. Unknown or missing 403 codes: preserve session, no automatic logout or retry
  }

  async function handleNotFoundError(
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
    if (parsed.status !== 404) {
      return;
    }

    if (!parsed.code || !ACCOUNT_NOT_FOUND_CODES.has(parsed.code)) {
      return;
    }

    if (!isTargetAccountNotFoundEndpoint(requestUrl)) {
      return;
    }

    await revalidateAccount(sessionGeneration, false);
  }

  return {
    handleForbiddenError,
    handleNotFoundError,
    resetForNewSession,
    getSessionGeneration,
  };
}
