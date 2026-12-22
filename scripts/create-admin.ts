/*
 * Creates the platform admin, or resets the password of an existing one.
 * The credentials come from the environment, so they never enter the repository:
 *
 *   ADMIN_EMAIL="..." ADMIN_PASSWORD="..." pnpm admin:create
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Set ADMIN_EMAIL to a valid email address.");
  if (password.length < 12) throw new Error("Set ADMIN_PASSWORD to at least 12 characters.");

  const existing = await db.user.findUnique({ where: { email }, select: { id: true, role: true } });
  if (existing && existing.role !== "ADMIN") throw new Error(`${email} already belongs to a ${existing.role} account. Use another email.`);

  const passwordHash = await bcrypt.hash(password, 12);
  if (existing) {
    // A new password also signs out every open admin session.
    await db.$transaction([
      db.user.update({ where: { id: existing.id }, data: { passwordHash } }),
      db.session.deleteMany({ where: { userId: existing.id } }),
    ]);
  } else {
    await db.user.create({ data: { email, passwordHash, role: "ADMIN" } });
  }
  console.log(`✓ Admin ${email} ${existing ? "updated" : "created"}.`);
}

main()
  .catch((e) => {
    console.error(`✗ ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
