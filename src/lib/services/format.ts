type DecimalLike = { toNumber(): number };

/** Prisma returns Decimal objects for money; components receive plain numbers. */
export function toNumber(value: DecimalLike | number | null | undefined) {
  if (value === null || value === undefined) return null;
  return typeof value === "number" ? value : value.toNumber();
}
