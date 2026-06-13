/**
 * Basic XSS mitigation for user-provided text stored in DB or echoed in responses.
 * React escapes on render; this protects logs, emails, and non-React consumers.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim();
}

export function sanitizeFields<T extends Record<string, unknown>>(data: T, fields: (keyof T)[]): T {
  const result = { ...data };
  for (const field of fields) {
    const value = result[field];
    if (typeof value === 'string') {
      result[field] = sanitizeText(value) as T[keyof T];
    }
  }
  return result;
}
