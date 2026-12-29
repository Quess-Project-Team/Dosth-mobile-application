import type { ParsedApiError } from '../utils/apiError';

export interface RefreshTokenStorage {
  getRefreshToken: () => Promise<string | null>;
  saveTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  saveUser?: (user: any) => Promise<void>;
  clearAuth: () => Promise<void>;
}

export interface RefreshTokenManagerDeps {
  executeRefreshRequest: (refreshToken: string) => Promise<{
    accessToken: string;
    refreshToken?: string;
    user?: any;
  }>;
  tokenStorage: RefreshTokenStorage;
  parseError: (error: unknown) => Pick<
    ParsedApiError,
    'status' | 'isRateLimited' | 'retryAfterSeconds' | 'retryAfterDeadlineMs' | 'userMessage'
  >;
  mapUser?: (backendUser: any) => any;
  now?: () => number;
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
  onLongCooldownNotify?: (message: string) => void;
}

function defaultSleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('Refresh wait aborted'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('Refresh wait aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function createRefreshTokenManager(deps: RefreshTokenManagerDeps) {
  const now = deps.now ?? (() => Date.now());
  const sleep = deps.sleep ?? defaultSleep;

  let refreshPromise: Promise<string> | null = null;
  let sessionGeneration = 0;
  let cooldownDeadlineMs: number | null = null;
  let lastCooldownError: unknown = null;
  let notifiedDeadlineMs: number | null = null;
  let activeAbortController: AbortController | null = null;

  function invalidateSession() {
    sessionGeneration += 1;
    cooldownDeadlineMs = null;
    lastCooldownError = null;
    notifiedDeadlineMs = null;
    if (activeAbortController) {
      activeAbortController.abort();
      activeAbortController = null;
    }
    refreshPromise = null;
  }

  function getCooldownDeadlineMs(): number | null {
    return cooldownDeadlineMs;
  }

  async function performSingleRefresh(
    storedRefreshToken: string,
    generation: number
  ): Promise<string> {
    const data = await deps.executeRefreshRequest(storedRefreshToken);
    if (generation !== sessionGeneration) {
      throw new Error('Session invalidated during token refresh');
    }
    if (!data?.accessToken) {
      throw new Error('Refresh response missing access token');
    }
    await deps.tokenStorage.saveTokens(
      data.accessToken,
      data.refreshToken || storedRefreshToken
    );
    if (generation !== sessionGeneration) {
      throw new Error('Session invalidated during token persistence');
    }
    if (data.user && deps.tokenStorage.saveUser && deps.mapUser) {
      await deps.tokenStorage.saveUser(deps.mapUser(data.user));
    }
    cooldownDeadlineMs = null;
    lastCooldownError = null;
    notifiedDeadlineMs = null;
    return data.accessToken;
  }

  async function refreshAccessToken(): Promise<string> {
    if (cooldownDeadlineMs !== null) {
      if (now() < cooldownDeadlineMs) {
        throw (
          lastCooldownError ??
          new Error('Token refresh is temporarily rate limited.')
        );
      }
      cooldownDeadlineMs = null;
      lastCooldownError = null;
    }

    if (refreshPromise) {
      return refreshPromise;
    }

    const generation = sessionGeneration;
    const abortController = new AbortController();
    activeAbortController = abortController;

    refreshPromise = (async () => {
      try {
        const storedRefreshToken = await deps.tokenStorage.getRefreshToken();
        if (generation !== sessionGeneration) {
          throw new Error('Session invalidated before token refresh');
        }
        if (!storedRefreshToken || !storedRefreshToken.trim()) {
          await deps.tokenStorage.clearAuth();
          throw new Error('No refresh token available');
        }

        try {
          return await performSingleRefresh(storedRefreshToken, generation);
        } catch (refreshError) {
          if (generation !== sessionGeneration) {
            throw refreshError;
          }

          const parsed = deps.parseError(refreshError);

          // Definitively invalid or expired refresh token -> clear session (only if still same generation)
          if (parsed.status === 401) {
            if (generation === sessionGeneration) {
              await deps.tokenStorage.clearAuth();
            }
            throw refreshError;
          }

          // HTTP 429 rate limiting -> preserve session and tokens
          if (parsed.isRateLimited) {
            const retrySeconds = parsed.retryAfterSeconds;
            const deadlineMs = parsed.retryAfterDeadlineMs ?? null;

            // Short cooldown (<= 30s): wait once and retry exactly once
            if (
              retrySeconds !== undefined &&
              retrySeconds <= 30 &&
              deadlineMs !== null
            ) {
              const waitMs = Math.max(0, deadlineMs - now());
              await sleep(waitMs, abortController.signal);
              if (generation !== sessionGeneration) {
                throw new Error('Session invalidated during refresh cooldown');
              }

              try {
                return await performSingleRefresh(storedRefreshToken, generation);
              } catch (retryError) {
                const retryParsed = deps.parseError(retryError);
                if (retryParsed.status === 401) {
                  if (generation === sessionGeneration) {
                    await deps.tokenStorage.clearAuth();
                  }
                } else if (
                  retryParsed.isRateLimited &&
                  retryParsed.retryAfterDeadlineMs
                ) {
                  cooldownDeadlineMs = retryParsed.retryAfterDeadlineMs;
                  lastCooldownError = retryError;
                }
                throw retryError;
              }
            }

            // Long cooldown (> 30s): record deadline, notify once, do not retry in background
            if (
              retrySeconds !== undefined &&
              retrySeconds > 30 &&
              deadlineMs !== null
            ) {
              cooldownDeadlineMs = deadlineMs;
              lastCooldownError = refreshError;
              if (notifiedDeadlineMs !== deadlineMs) {
                notifiedDeadlineMs = deadlineMs;
                deps.onLongCooldownNotify?.(parsed.userMessage);
              }
            }

            throw refreshError;
          }

          // Transient 503, network error, or other non-401 failure -> preserve session
          throw refreshError;
        }
      } finally {
        if (activeAbortController === abortController) {
          activeAbortController = null;
        }
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  }

  return {
    refreshAccessToken,
    invalidateSession,
    getCooldownDeadlineMs,
  };
}
