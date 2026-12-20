import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // `prisma generate` does not need a live database, so allow builds
    // without DATABASE_URL; migrate/seed commands will still require it.
    url: process.env.DATABASE_URL ?? "",
  },
});
