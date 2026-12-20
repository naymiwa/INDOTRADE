import "server-only";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import type { AppLocale } from "@/i18n/routing";
import type { RegisterInput } from "@/lib/validations/auth";
import { uniqueSlug } from "@/lib/utils/slug";

// Compared against when the email is unknown, so response time does not reveal
// whether an account exists.
const DUMMY_HASH = "$2b$12$GuYzqnyX5sX7zWaRc5OlauwKpYgsxeFnV02pbpQhljWH1wz3n9B6S";

export async function authenticate(email: string, password: string) {
  const user = await db.user.findUnique({
    where: { email },
    select: { id: true, role: true, passwordHash: true, preferredLanguage: true },
  });
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return null;
  return { id: user.id, role: user.role, preferredLanguage: user.preferredLanguage };
}

export class EmailTakenError extends Error {}

/** Creates the user and their role profile in one transaction. */
export async function registerUser(input: RegisterInput, locale: AppLocale) {
  const existing = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (existing) throw new EmailTakenError();

  const passwordHash = await hashPassword(input.password);

  if (input.role === "BUYER") {
    return db.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: "BUYER",
        preferredLanguage: locale,
        buyerProfile: {
          create: {
            fullName: input.fullName,
            companyName: input.companyName,
            country: input.country,
            businessType: input.businessType,
          },
        },
      },
      select: { id: true, role: true },
    });
  }

  const slug = await uniqueSlug(input.companyName, async (s) => !!(await db.supplierProfile.findUnique({ where: { slug: s }, select: { id: true } })));
  return db.user.create({
    data: {
      email: input.email,
      passwordHash,
      role: "SUPPLIER",
      preferredLanguage: locale,
      supplierProfile: {
        create: {
          contactName: input.fullName,
          companyName: input.companyName,
          slug,
          province: input.province,
          businessType: input.businessType,
          // New suppliers start as DRAFT and publish once their profile is ready.
          status: "DRAFT",
        },
      },
    },
    select: { id: true, role: true },
  });
}
