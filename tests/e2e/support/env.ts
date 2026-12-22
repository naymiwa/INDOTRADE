/**
 * Shared E2E environment helpers.
 * Used by both Playwright config and the test-database preparation script.
 */

export const DEFAULT_E2E_DATABASE_URL =
  "postgresql://nsusource:nsusource@localhost:5435/nsusource_test?schema=public";
export const DEFAULT_E2E_PORT = 3100;

export function getE2eDatabaseUrl(): string {
  return process.env.E2E_DATABASE_URL?.trim() || DEFAULT_E2E_DATABASE_URL;
}

export function getE2ePort(): number {
  const raw = process.env.E2E_PORT?.trim();
  const port = raw ? Number(raw) : DEFAULT_E2E_PORT;
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`Invalid E2E_PORT "${raw}": expected a TCP port number (1-65535).`);
  }
  return port;
}

export function getE2eBaseUrl(): string {
  return `http://127.0.0.1:${getE2ePort()}`;
}

/**
 * Hard safety guard: tests reset the target schema and seed it, so only a
 * database explicitly named with a `_test` suffix is allowed.
 */
export function assertTestDatabaseUrl(raw: string): {
  url: string;
  databaseName: string;
  host: string;
  port: string;
} {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Invalid E2E_DATABASE_URL: "${raw}" is not a valid PostgreSQL URL.`);
  }

  if (parsed.protocol !== "postgresql:" && parsed.protocol !== "postgres:") {
    throw new Error(`Invalid E2E_DATABASE_URL: expected a postgresql:// URL, got "${parsed.protocol}".`);
  }

  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\/+/, ""));
  if (!databaseName || !databaseName.endsWith("_test")) {
    throw new Error(
      `Refusing to prepare E2E database "${databaseName || "(empty)"}": ` +
        `the database name must end with "_test". ` +
        `Set E2E_DATABASE_URL to a dedicated test database (default: ${DEFAULT_E2E_DATABASE_URL}).`,
    );
  }

  return {
    url: raw.trim(),
    databaseName,
    host: parsed.hostname,
    port: parsed.port || "5432",
  };
}

export function maintenanceDatabaseUrl(raw: string): string {
  const parsed = new URL(raw);
  parsed.pathname = "/postgres";
  return parsed.toString();
}

export function quoteIdentifier(identifier: string): string {
  return `"${identifier.replace(/"/g, '""')}"`;
}

/** Admin account of the E2E database only; the real one is created with `pnpm admin:create`. */
export const E2E_ADMIN = { email: "admin@e2e.nusasource.test", password: "E2e-only-admin-1" };
