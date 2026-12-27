/**
 * Generates zero-padded coupon codes in bulk.
 * Example: prefix=OFFER, start=1, count=10000
 * → OFFER00001, OFFER00002, ..., OFFER10000
 */
export function generateCouponCodes(
  prefix: string,
  startNumber: number,
  count: number
): string[] {
  const codes: string[] = [];
  const totalDigits = Math.max(5, String(startNumber + count - 1).length);

  for (let i = 0; i < count; i++) {
    const num = startNumber + i;
    const padded = String(num).padStart(totalDigits, '0');
    codes.push(`${prefix.toUpperCase()}${padded}`);
  }

  return codes;
}

/**
 * Validates that a coupon code matches the expected format.
 * Alphanumeric characters only, 6-20 chars.
 */
export function isValidCouponFormat(code: string): boolean {
  return /^[A-Z0-9]{6,20}$/.test(code.toUpperCase());
}

/**
 * Splits an array into chunks for batch processing.
 */
export function chunkArray<T>(array: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
}
