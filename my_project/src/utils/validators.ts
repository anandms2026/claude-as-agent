const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Returns true if the string is a valid email address.
 * Uses a pragmatic regex — not RFC 5322 exhaustive, but covers 99%+ of real addresses.
 */
export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/**
 * Returns true if the password meets minimum strength requirements:
 *   - At least 8 characters
 *   - Contains at least one digit
 *   - Contains at least one special character
 */
export function isStrongPassword(value: string): boolean {
  if (value.length < 8) return false;
  if (!/\d/.test(value)) return false;
  if (!/[^a-zA-Z0-9]/.test(value)) return false;
  return true;
}

/**
 * Returns true if the string is a valid UUID (v1–v5).
 */
export function isUUID(value: string): boolean {
  return UUID_RE.test(value);
}

/**
 * Strips HTML tags and trims whitespace to prevent XSS when rendering user-supplied strings.
 * Use this before storing or displaying any user-provided text.
 */
export function sanitizeInput(value: string): string {
  return value
    .replace(/<[^>]*>/g, '') // strip HTML tags
    .replace(/[&<>"']/g, (char) => {
      const map: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
      };
      return map[char] ?? char;
    })
    .trim();
}
