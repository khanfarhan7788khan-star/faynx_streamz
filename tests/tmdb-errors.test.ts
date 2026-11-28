import assert from "node:assert/strict";
import test from "node:test";
import {
  diagnoseTMDBTransportError,
  isRetryableTMDBTransportError,
  isTMDBErrorCode,
  tmdbErrorForStatus,
  withTMDBTransportRetry,
} from "../src/lib/tmdb-errors.ts";

test("TMDB HTTP responses map to distinct safe categories", () => {
  assert.equal(tmdbErrorForStatus(401), "TMDB_KEY_INVALID");
  assert.equal(tmdbErrorForStatus(403), "TMDB_KEY_INVALID");
  assert.equal(tmdbErrorForStatus(429), "TMDB_RATE_LIMITED");
  assert.equal(tmdbErrorForStatus(503), "TMDB_SERVICE_ERROR");
  assert.equal(tmdbErrorForStatus(404), "TMDB_REQUEST_ERROR");
});

test("transport retry is bounded and only retries transient socket failures", async () => {
  let calls = 0;
  const result = await withTMDBTransportRetry(async () => {
    calls += 1;
    if (calls === 1) throw Object.assign(new Error("private details"), { code: "ECONNRESET" });
    return "ok";
  }, async () => {});
  assert.deepEqual(result, { value: "ok", attempts: 2 });
  assert.equal(calls, 2);

  assert.equal(isRetryableTMDBTransportError(Object.assign(new Error(), { code: "ETIMEDOUT" })), true);
  assert.equal(isRetryableTMDBTransportError(Object.assign(new Error(), { code: "EACCES" })), false);
  calls = 0;
  await assert.rejects(withTMDBTransportRetry(async () => {
    calls += 1;
    throw Object.assign(new Error("do not log"), { code: "ECONNRESET" });
  }, async () => {}));
  assert.equal(calls, 2);
});

test("only explicit TMDB error categories are treated as key or service errors", () => {
  assert.equal(isTMDBErrorCode("TMDB_KEY_MISSING"), true);
  assert.equal(isTMDBErrorCode("TMDB_NETWORK_ERROR"), true);
  assert.equal(isTMDBErrorCode("fetch failed"), false);
  assert.equal(isTMDBErrorCode("TMDB 401"), false);
});

test("transport diagnostics classify timeouts and only return whitelisted cause details", () => {
  const timeout = new Error("do not expose this message");
  timeout.name = "TimeoutError";
  assert.deepEqual(diagnoseTMDBTransportError(timeout), {
    category: "TMDB_TIMEOUT",
    cause: "TimeoutError",
    phase: "timeout",
  });

  const network = new TypeError("URL contains private query data");
  network.cause = { code: "EACCES", message: "do not expose this message" };
  assert.deepEqual(diagnoseTMDBTransportError(network), {
    category: "TMDB_NETWORK_ERROR",
    cause: "EACCES",
    phase: "transport_unknown",
  });

  const unknown = new Error("may include a URL or credential");
  assert.deepEqual(diagnoseTMDBTransportError(unknown), {
    category: "TMDB_NETWORK_ERROR",
    cause: "UnknownTransportError",
    phase: "transport_unknown",
  });

  const socketReadError = Object.assign(new Error("hidden transport message"), {
    code: "ECONNRESET",
    syscall: "read",
  });
  const aggregate = Object.assign(new AggregateError([socketReadError]), { code: "ECONNRESET" });
  const wrapped = new TypeError("must not leak");
  wrapped.cause = aggregate;
  assert.deepEqual(diagnoseTMDBTransportError(wrapped), {
    category: "TMDB_NETWORK_ERROR",
    cause: "ECONNRESET",
    phase: "response_read",
  });
});
