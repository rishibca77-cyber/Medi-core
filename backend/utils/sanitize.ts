/**
 * Recursively strips MongoDB query operator prefixes (`$`) and dotted key paths
 * from untrusted plain objects to prevent NoSQL operator injection.
 */
export function sanitizeNoSqlPayload<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeNoSqlPayload(item)) as unknown as T;
  }

  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const cleanObject: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleanObject[key] = sanitizeNoSqlPayload(entry);
    }
    return cleanObject as T;
  }

  return value;
}
