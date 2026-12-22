import assert from "node:assert/strict";
import test from "node:test";
import { reviewSchema } from "../../src/lib/validations/admin";
import { registerSchema } from "../../src/lib/validations/auth";

test("nobody can register as an admin", () => {
  const base = { email: "a@b.co", password: "Password123", fullName: "A", companyName: "B" };
  const buyer = { ...base, role: "BUYER", country: "JP", businessType: "importer" };
  assert.equal(registerSchema.safeParse(buyer).success, true);
  assert.equal(registerSchema.safeParse({ ...buyer, role: "ADMIN" }).success, false);
});

test("verified and rejected need an explanation, reviewed does not", () => {
  const review = (decision: string, note = "") => reviewSchema.safeParse({ documentId: "x", decision, note }).success;
  assert.equal(review("REVIEWED"), true);
  assert.equal(review("VERIFIED"), false);
  assert.equal(review("REJECTED", "   short   "), false);
  assert.equal(review("VERIFIED", "BPJPH register, found"), true);
  assert.equal(review("UPLOADED"), false);
});
