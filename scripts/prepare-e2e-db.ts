/*
 * Prepares the dedicated E2E PostgreSQL database:
 *   1. guards that the target database name ends with `_test`
 *   2. creates it when missing
 *   3. resets its public schema
 *   4. applies Prisma migrations and runs the demo seed
 *
 * Usage: pnpm test:e2e:prepare
 */
import "dotenv/config";
import { spawnSync } from "node:child_process";
import { Client } from "pg";
import {
  E2E_ADMIN,
  assertTestDatabaseUrl,
  getE2eDatabaseUrl,
  maintenanceDatabaseUrl,
  quoteIdentifier,
} from "../tests/e2e/support/env";

function runCommand(command: string, args: string[], databaseUrl: string, extraEnv: Record<string, string> = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: databaseUrl, ...extraEnv },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${command} ${args.join(" ")}`);
  }
}

async function ensureDatabase(target: { url: string; databaseName: string; host: string; port: string }) {
  const admin = new Client({ connectionString: maintenanceDatabaseUrl(target.url) });
  try {
    await admin.connect();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Could not connect to PostgreSQL at ${target.host}:${target.port} while preparing ` +
        `"${target.databaseName}". Make sure the database server is running ` +
        `(e.g. Docker container nsusource-postgres). ${reason}`,
    );
  }

  try {
    const exists = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [
      target.databaseName,
    ]);
    if ((exists.rowCount ?? 0) === 0) {
      // Identifier is quoted from a URL-derived name and validated by the `_test` guard.
      await admin.query(`CREATE DATABASE ${quoteIdentifier(target.databaseName)}`);
      console.log(`› Created database "${target.databaseName}"`);
    }
  } finally {
    await admin.end();
  }
}

async function resetSchema(databaseUrl: string) {
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  } finally {
    await client.end();
  }
}

async function main() {
  const target = assertTestDatabaseUrl(getE2eDatabaseUrl());
  console.log(
    `› Preparing E2E database "${target.databaseName}" at ${target.host}:${target.port}`,
  );

  await ensureDatabase(target);
  await resetSchema(target.url);
  console.log("› Applied fresh public schema; running migrations");

  runCommand("pnpm", ["exec", "prisma", "migrate", "deploy"], target.url);
  runCommand("pnpm", ["exec", "tsx", "prisma/seed.ts"], target.url);
  // Throwaway admin that only ever exists in the test database.
  runCommand("pnpm", ["exec", "tsx", "scripts/create-admin.ts"], target.url, {
    ADMIN_EMAIL: E2E_ADMIN.email,
    ADMIN_PASSWORD: E2E_ADMIN.password,
  });

  console.log(`✓ E2E database "${target.databaseName}" is migrated and seeded.`);
}

main().catch((error) => {
  console.error(`\n✗ E2E database preparation failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
