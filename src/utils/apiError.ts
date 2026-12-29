import { AxiosError, isAxiosError as axiosIsAxiosError } from 'axios';
import type { BackendApiError, BackendApiFieldError } from '../types/auth';

/**
 * Parsed and sanitized API error representation for application-wide use.
 */
export interface ParsedApiError {
  /** Safe, human-readable message suitable for direct UI display (e.g. alerts or error banners) */
  userMessage: string;
  /** Raw backend message if available (for logging/debugging only, do not show raw to users) */
  rawMessage?: string;
  /** HTTP status code (e.g. 400, 401, 403, 404, 409, 429, 500, 503) */
  status?: number;
  /** Backend error code string (e.g. 'VALIDATION_ERROR', 'USERNAME_TAKEN', 'AUTHENTICATION_FAILED') */
  code?: string;
  /** Request path reported by the server */
  path?: string;
  /** ISO timestamp reported by the server */
  timestamp?: string;
  /** Structured map of field names to sanitized error messages for form inputs */
  fieldErrors: Record<string, string>;
  /** Array of raw field errors from backend */
  fieldErrorsList: BackendApiFieldError[];
  /** Retry-After duration in seconds (for 429 rate limits) */
  retryAfterSeconds?: number;
  /** Epoch timestamp (ms) when the rate limit expires, if Retry-After was provided */
  retryAfterDeadlineMs?: number;
  /** True if the request failed due to lack of network connectivity */
  isNetworkError: boolean;
  /** True if the request timed out */
  isTimeout: boolean;
  /** True if the error is a client validation failure (HTTP 400 or 422) */
  isValidationError: boolean;
  /** True if the error is an authentication failure (HTTP 401) */
  isAuthError: boolean;
  /** True if access was forbidden (HTTP 403) */
  isForbidden: boolean;
  /** True if a conflict occurred (HTTP 409) */
  isConflict: boolean;
  /** True if rate limited (HTTP 429) */
  isRateLimited: boolean;
  /** True if server-side failure occurred (HTTP 500-599) */
  isServerError: boolean;
}

/**
 * Determines whether an error message string is safe to present to end users.
 * Filters out internal Java exceptions, database details, stack traces,
 * SQL statements, file system paths, and framework diagnostics.
 */
export function isSafeUserMessage(message?: unknown): message is string {
  if (typeof message !== 'string') return false;
  const trimmed = message.trim();
  if (!trimmed || trimmed.length === 0 || trimmed.length > 255) return false;

  // Filter out HTML strings (e.g. default Tomcat 500 error pages)
  if (/<[a-z][\s\S]*>/i.test(trimmed)) return false;

  // Filter out stack traces or source file lines
  if (/(\bat\s+[a-zA-Z0-9_$.]+\s*\(|\.java:\d+|\.ts:\d+|\.js:\d+)/i.test(trimmed)) return false;

  // Filter out file system paths and URLs with internal hosts
  if (/([a-zA-Z]:\\|\/(?:usr|var|etc|home|app|node_modules)\/)/i.test(trimmed)) return false;

  // Filter out technical exception names and framework packages
  const technicalPatterns = [
    /\b(exception|throwable|error\b:)/i,
    /\b(org\.springframework|com\.dosth|java\.|javax\.|jakarta\.|org\.hibernate)\b/i,
    /\b(nullpointer|classnotfound|nosuchmethod|illegalargument|indexoutofbounds)\b/i,
    /\b(sql|psql|mysql|jdbc|jpa|datasource|hibernate|query|syntax\s*error)\b/i,
    /\b(constraintviolation|foreign\s*key|unique\s*constraint|table\s+['"`]?\w+['"`]?)\b/i,
    /\b(json\s*(?:parse|mapping|syntax)|cannot\s*(?:deserialize|construct)|unrecognized\s*property)\b/i,
    /\b(typeerror|referenceerror|syntaxerror|cannot\s*read\s*properties)\b/i,
    /\b(eval|token\s*expired\s*at|jwt\s*signature)\b/i,
  ];

  for (const pattern of technicalPatterns) {
    if (pattern.test(trimmed)) {
      return false;
    }
  }

  return true;
}

/**
 * Parsed Retry-After result with remaining duration in seconds and deadline timestamp.
 */
export interface ParsedRetryAfter {
  seconds: number;
  deadlineMs: number;
}

/**
 * Extracts a header value case-insensitively from Axios/Fetch/plain header objects.
 */
function getHeaderCaseInsensitive(headers: unknown, name: string): string | undefined {
  if (!headers || typeof headers !== 'object') return undefined;

  const target = name.toLowerCase();

  // Support Fetch Headers or AxiosHeaders with .get()
  if ('get' in headers && typeof (headers as { get?: unknown }).get === 'function') {
    const val = (headers as { get: (k: string) => unknown }).get(name) ??
      (headers as { get: (k: string) => unknown }).get(target);
    if (typeof val === 'string' && val.trim().length > 0) return val.trim();
    if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  }

  for (const [key, val] of Object.entries(headers as Record<string, unknown>)) {
    if (key.toLowerCase() === target) {
      if (typeof val === 'string' && val.trim().length > 0) return val.trim();
      if (typeof val === 'number' && Number.isFinite(val)) return String(val);
      if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'string') {
        const first = val[0].trim();
        if (first.length > 0) return first;
      }
    }
  }

  return undefined;
}

/**
 * Parses a Retry-After header value (whole seconds or HTTP-date) into remaining seconds and deadline.
 * Returns undefined for missing, malformed, negative, zero, or expired values.
 */
export function parseRetryAfter(
  headerValue: unknown,
  nowMs: number = Date.now()
): ParsedRetryAfter | undefined {
  if (typeof headerValue !== 'string' && typeof headerValue !== 'number') {
    return undefined;
  }

  const raw = String(headerValue).trim();
  if (!raw) return undefined;

  // 1. Whole seconds format (strictly digits, optionally signed to reject negative)
  if (/^-?\d+$/.test(raw)) {
    const seconds = Number(raw);
    if (!Number.isSafeInteger(seconds) || seconds <= 0) {
      return undefined;
    }
    return {
      seconds,
      deadlineMs: nowMs + seconds * 1000,
    };
  }

  // 2. HTTP-date format
  const parsedDateMs = Date.parse(raw);
  if (Number.isNaN(parsedDateMs)) {
    return undefined;
  }

  const diffMs = parsedDateMs - nowMs;
  if (diffMs <= 0) {
    return undefined;
  }

  const seconds = Math.ceil(diffMs / 1000);
  return {
    seconds,
    deadlineMs: parsedDateMs,
  };
}

/**
 * Parses the Retry-After header from an HTTP response headers object.
 */
export function parseRetryAfterFromHeaders(
  headers: unknown,
  nowMs: number = Date.now()
): ParsedRetryAfter | undefined {
  const raw = getHeaderCaseInsensitive(headers, 'retry-after');
  return parseRetryAfter(raw, nowMs);
}

/**
 * Formats a Retry-After duration in seconds into a rounded-up minute retry prompt.
 */
export function formatRetryAfterMessage(seconds: number): string {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `Try again in ${minutes} min.`;
}

/**
 * Type guard to check if an unknown error is an Axios error or HTTP response error.
 */
export function isAxiosError(error: unknown): error is AxiosError<BackendApiError> {
  return (
    axiosIsAxiosError(error) ||
    Boolean(
      error &&
        typeof error === 'object' &&
        ('isAxiosError' in error ||
          ('response' in error &&
            typeof (error as any).response === 'object' &&
            (error as any).response !== null &&
            'status' in (error as any).response))
    )
  );
}

/**
 * Formats a camelCase or snake_case field name into human-readable words.
 */
function formatFieldName(field: string): string {
  return field
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Parses any thrown error into a normalized, user-safe ParsedApiError.
 */
export function parseApiError(error: unknown): ParsedApiError {
  const result: ParsedApiError = {
    userMessage: 'An unexpected error occurred. Please try again.',
    fieldErrors: {},
    fieldErrorsList: [],
    isNetworkError: false,
    isTimeout: false,
    isValidationError: false,
    isAuthError: false,
    isForbidden: false,
    isConflict: false,
    isRateLimited: false,
    isServerError: false,
  };

  // Handle request timeout (AxiosError, Node Error, or generic timeout with ECONNABORTED / ETIMEDOUT)
  const isTimeout =
    Boolean(
      (error && typeof error === 'object' && 'code' in error && (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')) ||
      (error instanceof Error && (error.name === 'TimeoutError' || error.message?.toLowerCase().includes('timeout')))
    );

  if (isTimeout) {
    result.isTimeout = true;
    result.isNetworkError = true;
    result.userMessage = 'Request timed out. Please check your connection and try again.';
    if (error instanceof Error) {
      result.rawMessage = error.message;
    }
    return result;
  }

  // Handle generic network failure without HTTP response across shapes
  const isNetworkFailure =
    Boolean(
      (error && typeof error === 'object' && 'code' in error && (error.code === 'ERR_NETWORK' || error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED')) ||
      (error instanceof Error && error.message?.toLowerCase().includes('network error'))
    );

  if (isNetworkFailure) {
    result.isNetworkError = true;
    result.userMessage =
      'Unable to connect to the server. Please check your internet connection and try again.';
    if (error instanceof Error) {
      result.rawMessage = error.message;
    }
    return result;
  }

  // Handle non-Axios runtime errors (JS exceptions) safely
  if (!isAxiosError(error)) {
    if (error instanceof Error) {
      result.rawMessage = error.message;
      result.userMessage = isSafeUserMessage(error.message)
        ? error.message
        : 'An unexpected application error occurred. Please try again.';
    }
    return result;
  }

  // Handle network failure without HTTP response (offline/gateway down)
  if (!error.response) {
    result.isNetworkError = true;
    result.userMessage =
      'Unable to connect to the server. Please check your internet connection and try again.';
    return result;
  }

  const { status, data, headers } = error.response;
  result.status = status;

  // Extract structured backend payload if available
  if (data && typeof data === 'object') {
    result.code = data.code;
    result.path = data.path;
    result.timestamp = data.timestamp;
    result.rawMessage = data.message;

    // Sanitize field-level errors (array format from GlobalExceptionHandler)
    if (Array.isArray(data.fieldErrors)) {
      result.fieldErrorsList = data.fieldErrors;
      data.fieldErrors.forEach((fe) => {
        if (fe && typeof fe === 'object' && fe.field) {
          const fieldName = String(fe.field);
          const rawMessage = fe.message;
          const cleanMessage = isSafeUserMessage(rawMessage)
            ? rawMessage
            : `Please provide a valid ${formatFieldName(fieldName)}.`;
          result.fieldErrors[fieldName] = cleanMessage;
        }
      });
    }

    // Sanitize map-format field errors (from KycExceptionHandler)
    const rawErrorsMap = (data as { errors?: unknown }).errors;
    if (rawErrorsMap && typeof rawErrorsMap === 'object' && !Array.isArray(rawErrorsMap)) {
      Object.entries(rawErrorsMap as Record<string, unknown>).forEach(([fieldName, rawMessage]) => {
        if (!result.fieldErrors[fieldName]) {
          const cleanMessage = isSafeUserMessage(rawMessage)
            ? rawMessage
            : `Please provide a valid ${formatFieldName(fieldName)}.`;
          result.fieldErrors[fieldName] = cleanMessage;
        }
      });
    }
  }

  // Parse Retry-After header for 429 rate limit responses
  if (status === 429 && headers) {
    const parsedRetry = parseRetryAfterFromHeaders(headers);
    if (parsedRetry) {
      result.retryAfterSeconds = parsedRetry.seconds;
      result.retryAfterDeadlineMs = parsedRetry.deadlineMs;
    }
  }

  // Map status codes to user-safe messages while preserving domain information
  switch (status) {
    case 400: {
      result.isValidationError = true;
      if (result.code === 'VALIDATION_ERROR' && Object.keys(result.fieldErrors).length > 0) {
        const messages = Object.values(result.fieldErrors);
        result.userMessage =
          messages.length > 0
            ? messages.join('. ')
            : 'Please correct the highlighted form errors.';
      } else if (result.code === 'MALFORMED_REQUEST') {
        result.userMessage = 'Malformed request. Please check your input and try again.';
      } else if (result.code === 'INVALID_PARAMETER') {
        result.userMessage = 'One or more request parameters are invalid. Please check your input.';
      } else {
        result.userMessage = isSafeUserMessage(result.rawMessage)
          ? result.rawMessage
          : 'Validation failed. Please check your input.';
      }
      break;
    }

    case 401: {
      result.isAuthError = true;
      if (
        result.code === 'AUTHENTICATION_FAILED' ||
        result.code === 'INVALID_CREDENTIALS'
      ) {
        result.userMessage = 'Invalid username or password. Please try again.';
      } else if (
        result.code === 'SESSION_EXPIRED' ||
        result.code === 'REFRESH_TOKEN_EXPIRED'
      ) {
        result.userMessage = 'Your session has expired. Please log in again.';
      } else if (result.code === 'REFRESH_TOKEN_INVALID') {
        result.userMessage = 'Your session is invalid. Please log in again.';
      } else {
        result.userMessage = isSafeUserMessage(result.rawMessage)
          ? result.rawMessage
          : 'Authentication failed. Please log in again.';
      }
      break;
    }

    case 403: {
      result.isForbidden = true;
      if (result.code === 'ACCOUNT_NOT_ACTIVE') {
        result.userMessage =
          'Your account is suspended or inactive. Please contact support.';
      } else if (result.code === 'HELPER_ACCOUNT_BLOCKED') {
        result.userMessage =
          'Your helper account is currently blocked or pending approval. Please contact support.';
      } else {
        result.userMessage = isSafeUserMessage(result.rawMessage)
          ? result.rawMessage
          : 'Access denied. You do not have permission to perform this action.';
      }
      break;
    }

    case 404: {
      result.userMessage = isSafeUserMessage(result.rawMessage)
        ? result.rawMessage
        : 'The requested resource was not found.';
      break;
    }

    case 405: {
      result.userMessage = 'Request method not supported. Please update your application.';
      break;
    }

    case 409: {
      result.isConflict = true;
      if (result.code === 'USERNAME_TAKEN') {
        result.userMessage = 'This username is already taken. Please choose another.';
      } else if (result.code === 'PHONE_ALREADY_REGISTERED') {
        result.userMessage =
          'This phone number is already registered. Please log in instead.';
      } else {
        result.userMessage = isSafeUserMessage(result.rawMessage)
          ? result.rawMessage
          : 'A conflicting record already exists.';
      }
      break;
    }

    case 422: {
      result.isValidationError = true;
      result.userMessage = isSafeUserMessage(result.rawMessage)
        ? result.rawMessage
        : 'The submitted information could not be processed. Please check your input.';
      break;
    }

    case 429: {
      result.isRateLimited = true;
      const baseMessage = isSafeUserMessage(result.rawMessage)
        ? result.rawMessage.trim()
        : 'Too many attempts. Please wait a few minutes before trying again.';
      if (result.retryAfterSeconds) {
        result.userMessage = `${baseMessage} ${formatRetryAfterMessage(result.retryAfterSeconds)}`;
      } else {
        result.userMessage = baseMessage;
      }
      break;
    }

    case 503: {
      result.isServerError = true;
      if (result.code === 'REQUEST_FAILED') {
        result.userMessage =
          'Security services are temporarily unavailable. Please try again shortly.';
      } else {
        result.userMessage =
          'The service is temporarily unavailable. Please try again later.';
      }
      break;
    }

    default: {
      if (status >= 500) {
        // Never expose raw backend messages for 5xx server errors
        result.isServerError = true;
        result.userMessage =
          'An unexpected server error occurred. Please try again later.';
      } else {
        result.userMessage = isSafeUserMessage(result.rawMessage)
          ? result.rawMessage
          : 'An unexpected error occurred. Please try again.';
      }
      break;
    }
  }

  return result;
}

/**
 * Returns a single user-friendly message string from any error.
 */
export function getErrorMessage(error: unknown): string {
  return parseApiError(error).userMessage;
}

/**
 * Returns field-level errors as a record (e.g. `{ username: 'Invalid username' }`), or empty object.
 */
export function getFieldErrors(error: unknown): Record<string, string> {
  return parseApiError(error).fieldErrors;
}
