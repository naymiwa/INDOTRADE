import { randomUUID } from "node:crypto";

export const TEST_PASSWORD = "TestPass1234";

/** Unique suffix for names, emails, and reference text across test runs. */
export function uniqueSuffix(prefix = "e2e"): string {
  return `${prefix}-${Date.now().toString(36)}-${randomUUID().slice(0, 6)}`;
}

export function uniqueEmail(prefix = "buyer"): string {
  return `${prefix}.${Date.now()}.${randomUUID().slice(0, 8)}@example.test`;
}

/** Future YYYY-MM-DD date, avoiding hard-coded dates that expire over time. */
export function futureDate(daysFromNow = 60): string {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

export type BuyerRegistrationData = {
  role: "BUYER";
  fullName: string;
  companyName: string;
  email: string;
  password: string;
  country: string;
  businessType: string;
};

export type SupplierRegistrationData = {
  role: "SUPPLIER";
  fullName: string;
  companyName: string;
  email: string;
  password: string;
  province: string;
  businessType: string;
};

export function buyerRegistration(overrides: Partial<BuyerRegistrationData> = {}): BuyerRegistrationData {
  const suffix = uniqueSuffix("buyer");
  return {
    role: "BUYER",
    fullName: `E2E Buyer ${suffix}`,
    companyName: `E2E Imports ${suffix}`,
    email: uniqueEmail("buyer"),
    password: TEST_PASSWORD,
    country: "US",
    businessType: "importer",
    ...overrides,
  };
}

export function supplierRegistration(
  overrides: Partial<SupplierRegistrationData> = {},
): SupplierRegistrationData {
  const suffix = uniqueSuffix("supplier");
  return {
    role: "SUPPLIER",
    fullName: `E2E Supplier ${suffix}`,
    companyName: `E2E Exports ${suffix}`,
    email: uniqueEmail("supplier"),
    password: TEST_PASSWORD,
    province: "Bali",
    businessType: "manufacturer",
    ...overrides,
  };
}
