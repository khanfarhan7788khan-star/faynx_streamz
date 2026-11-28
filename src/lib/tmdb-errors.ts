export const TMDB_ERROR_CODES = [
  "TMDB_KEY_MISSING",
  "TMDB_KEY_INVALID",
  "TMDB_RATE_LIMITED",
  "TMDB_NETWORK_ERROR",
  "TMDB_TIMEOUT",
  "TMDB_SERVICE_ERROR",
  "TMDB_REQUEST_ERROR",
  "TMDB_RESPONSE_ERROR",
] as const;

export type TMDBErrorCode = (typeof TMDB_ERROR_CODES)[number];

const SAFE_ERROR_NAMES = new Set(["AbortError", "NetworkError", "TimeoutError", "TypeError"]);
const SAFE_SYSTEM_CODES = new Set([
  "EACCES",
  "ECONNREFUSED",
  "ECONNRESET",
  "ENETUNREACH",
  "ENOTFOUND",
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
  "ERR_TLS_CERT_ALTNAME_INVALID",
  "CERT_HAS_EXPIRED",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
]);
const SAFE_SYSCALLS = new Set(["getaddrinfo", "connect", "write", "read"]);

function findSafeTransportDetails(error: unknown): { code?: string; syscall?: string } {
  const pending: unknown[] = [error];
  const visited = new Set<unknown>();
  let code: string | undefined;
  let syscall: string | undefined;

  while (pending.length > 0 && visited.size < 8) {
    const current = pending.shift();
    if (!current || typeof current !== "object" || visited.has(current)) continue;
    visited.add(current);

    if (!code && "code" in current && typeof current.code === "string" && SAFE_SYSTEM_CODES.has(current.code)) code = current.code;
    if (!syscall && "syscall" in current && typeof current.syscall === "string" && SAFE_SYSCALLS.has(current.syscall)) {
      syscall = current.syscall;
    }
    if ("cause" in current) pending.push(current.cause);
    if ("errors" in current && Array.isArray(current.errors)) pending.push(...current.errors);
  }

  return { code, syscall };
}

/** Retry only resets/timeouts that can occur transiently while contacting TMDB. */
export function isRetryableTMDBTransportError(error: unknown): boolean {
  const { code } = findSafeTransportDetails(error);
  return code === "ECONNRESET" || code === "ETIMEDOUT";
}

/** One bounded retry prevents a transient socket reset from taking down a page. */
export async function withTMDBTransportRetry<T>(
  operation: () => Promise<T>,
  wait: (milliseconds: number) => Promise<void> = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
): Promise<{ value: T; attempts: number }> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return { value: await operation(), attempts: attempt };
    } catch (error) {
      if (attempt >= 2 || !isRetryableTMDBTransportError(error)) throw error;
      await wait(250);
    }
  }
}

export function diagnoseTMDBTransportError(error: unknown): {
  category: "TMDB_NETWORK_ERROR" | "TMDB_TIMEOUT";
  cause: string;
  phase: string;
} {
  const errorName = error instanceof Error ? error.name : "";
  const timedOut = errorName === "TimeoutError" || errorName === "AbortError";
  const { code: causeCode, syscall } = findSafeTransportDetails(error);
  const phase = timedOut ? "timeout"
    : syscall === "getaddrinfo" ? "dns_lookup"
      : syscall === "connect" ? "tcp_connect"
        : syscall === "write" ? "request_write"
          : syscall === "read" ? "response_read"
            : causeCode?.includes("TLS") || causeCode?.includes("CERT") || causeCode?.includes("LEAF")
              ? "tls_handshake"
              : causeCode === "ECONNRESET" ? "connection_reset_before_response"
                : "transport_unknown";

  return {
    category: timedOut ? "TMDB_TIMEOUT" : "TMDB_NETWORK_ERROR",
    cause: typeof causeCode === "string" && SAFE_SYSTEM_CODES.has(causeCode)
      ? causeCode
      : SAFE_ERROR_NAMES.has(errorName) ? errorName : "UnknownTransportError",
    phase,
  };
}

export class TMDBRequestError extends Error {
  readonly code: TMDBErrorCode;

  constructor(code: TMDBErrorCode) {
    super(code);
    this.name = "TMDBRequestError";
    this.code = code;
  }
}

export function isTMDBErrorCode(value: string): value is TMDBErrorCode {
  return (TMDB_ERROR_CODES as readonly string[]).includes(value);
}

export function tmdbErrorForStatus(status: number): TMDBErrorCode {
  if (status === 401 || status === 403) return "TMDB_KEY_INVALID";
  if (status === 429) return "TMDB_RATE_LIMITED";
  if (status >= 500) return "TMDB_SERVICE_ERROR";
  return "TMDB_REQUEST_ERROR";
}
