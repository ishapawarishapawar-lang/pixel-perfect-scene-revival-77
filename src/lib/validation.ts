export const isEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Indian mobile number: exactly 10 digits, starting with 6, 7, 8 or 9. */
export const isMobile = (v: string): boolean => /^[6-9]\d{9}$/.test(v.trim());

/** Returns a message when the password is too weak, otherwise an empty string. */
export function passwordIssue(v: string): string {
  if (v.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return "Include at least one letter and one number.";
  return "";
}

export type Errors = Record<string, string>;

/** Checks that each named field has a non-empty value. */
export function requireFields(values: Record<string, string>, labels: Record<string, string>): Errors {
  const errors: Errors = {};
  for (const [key, label] of Object.entries(labels)) {
    if (!(values[key] ?? "").trim()) errors[key] = `${label} is required.`;
  }
  return errors;
}

export function positiveNumber(v: string): number | null {
  const n = Number(v);
  return v.trim() !== "" && Number.isFinite(n) && n > 0 ? n : null;
}
